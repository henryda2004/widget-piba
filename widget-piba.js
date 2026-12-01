const USUARIO = "henryda2004"
const REPO = "widget-piba"
const RAMA = "main"
const BASE = `https://raw.githubusercontent.com/${USUARIO}/${REPO}/${RAMA}/`

const MINUTOS_REFRESCO = 30

const fm = FileManager.local()
const dir = fm.joinPath(fm.documentsDirectory(), "widget-piba")
if (!fm.fileExists(dir)) fm.createDirectory(dir)
const rutaDatos = fm.joinPath(dir, "config.json")
const rutaImagen = fm.joinPath(dir, "ultima.png")
const rutaIndice = fm.joinPath(dir, "indice.txt")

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

function elegirIndice(total) {
  let anterior = -1
  if (fm.fileExists(rutaIndice)) anterior = parseInt(fm.readString(rutaIndice))
  let i = Math.floor(Math.random() * total)
  if (total > 1 && i === anterior) i = (i + 1) % total
  fm.writeString(rutaIndice, String(i))
  return i
}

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
  await widget.presentSmall()
}
Script.complete()