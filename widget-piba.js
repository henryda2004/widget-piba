// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: red; icon-glyph: heart;

// ===== Configuración =====
const USUARIO = "henryda2004"
const REPO = "widget-piba"
const RAMA = "main"
const BASE = `https://raw.githubusercontent.com/${USUARIO}/${REPO}/${RAMA}/`

// Cada cuántos minutos pedirle a iOS que refresque (iOS decide al final)
const MINUTOS_REFRESCO = 30

// ===== Caché local (para que funcione aunque no haya internet) =====
const fm = FileManager.local()
const dir = fm.joinPath(fm.documentsDirectory(), "widget-piba")
if (!fm.fileExists(dir)) fm.createDirectory(dir)
const rutaDatos = fm.joinPath(dir, "config.json")
const rutaImagen = fm.joinPath(dir, "ultima.png")
const rutaIndice = fm.joinPath(dir, "indice.txt")

// Descarga config.json del repo; si falla, usa la última copia guardada
async function cargarDatos() {
  try {
    const datos = await new Request(BASE + "config.json").loadJSON()
    fm.writeString(rutaDatos, JSON.stringify(datos))
    return datos
  } catch (e) {
    if (fm.fileExists(rutaDatos)) return JSON.parse(fm.readString(rutaDatos))
    return null
  }
}

// Escoge una imagen al azar, sin repetir la anterior
function elegirIndice(total) {
  let anterior = -1
  if (fm.fileExists(rutaIndice)) anterior = parseInt(fm.readString(rutaIndice))
  let i = Math.floor(Math.random() * total)
  if (total > 1 && i === anterior) i = (i + 1) % total
  fm.writeString(rutaIndice, String(i))
  return i
}

// Descarga la imagen elegida; si falla, muestra la última que se vio
async function cargarImagen(datos) {
  try {
    const i = elegirIndice(datos.imagenes.length)
    const img = await new Request(BASE + datos.imagenes[i]).loadImage()
    fm.writeImage(rutaImagen, img)
    return img
  } catch (e) {
    return fm.fileExists(rutaImagen) ? fm.readImage(rutaImagen) : null
  }
}

async function crearWidget() {
  const datos = await cargarDatos()
  const w = new ListWidget()

  // Fondo con degradado (los colores salen del config.json)
  const colores = (datos && datos.fondo) || ["#FFF8E7", "#FFE3EC"]
  const grad = new LinearGradient()
  grad.colors = colores.map(c => new Color(c))
  grad.locations = [0, 1]
  w.backgroundGradient = grad

  const img = datos ? await cargarImagen(datos) : null
  if (img) {
    w.addSpacer()
    const wi = w.addImage(img)
    wi.centerAlignImage()
    wi.applyFittingContentMode()
    w.addSpacer()
  } else {
    const t = w.addText("💌")
    t.font = Font.systemFont(40)
    t.centerAlignText()
  }

  w.refreshAfterDate = new Date(Date.now() + MINUTOS_REFRESCO * 60 * 1000)
  return w
}

const widget = await crearWidget()
if (config.runsInWidget) {
  Script.setWidget(widget)
} else {
  // Al correrlo dentro de la app, muestra una vista previa
  await widget.presentSmall()
}
Script.complete()
