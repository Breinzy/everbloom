-- Aseprite batch script. All paths come from the fixed preset in server.cjs.
local sheet = Sprite(195, 144, ColorMode.RGB)
local initial = sheet.layers[1]
local function place(key, title, w, h, x, y)
  local src = Sprite{fromFile=app.params[key], oneFrame=true}
  assert(src.width == w and src.height == h, "Invalid cell for " .. title)
  local pixels = Image(w, h, ColorMode.RGB)
  pixels:drawSprite(src, 1, Point(0, 0))
  src:close()
  local layer = sheet:newLayer()
  layer.name = title
  sheet:newCel(layer, 1, pixels, Point(x, y))
end
place("scene", "Bakery ground", 195, 144, 0, 0)
place("player", "Player", 40, 56, 75, 36)
place("pika", "Pika", 30, 26, 118, 70)
place("yuuki", "Yuuki", 30, 26, 47, 77)
sheet:deleteLayer(initial)
sheet:saveAs(app.params.document)
sheet:saveCopyAs(app.params.preview)
