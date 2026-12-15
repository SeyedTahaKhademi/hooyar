// Compile the original 1254px artwork into platform resources on macOS.
// The visible tile runs from x=163..1090, y=172..1073. Use a square
// viewport centered on the tile, preserving the original corner radii.
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const os = require('node:os')
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hooyar-'))
const set = path.join(dir,'hooyar.iconset')
fs.mkdirSync(set)
const source = 'assets/hooyar.png'
const master = path.join(dir, 'icon.png')
const sips = (...args) => execFileSync('sips',args)
sips('--cropToHeightWidth','928','928','--cropOffset','159','163',source,'--out',master)
const resize = (size, dest) => sips('-z',String(size),String(size),master,'--out',dest)
for(const size of [16,32,128,256,512]) {
  resize(size,path.join(set,'icon_'+size+'x'+size+'.png'))
  resize(size*2,path.join(set,'icon_'+size+'x'+size+'@2x.png'))
}
function chunk(type, data) {
  const head = Buffer.alloc(8)
  head.write(type)
  head.writeUInt32BE(data.length + 8,4)
  return Buffer.concat([head,data])
}
const entries = ['icp4','ic11','icp5','ic12','ic07','ic13','ic08','ic14','ic09','ic10'].map((type,i) => {
  const size = [16,32,128,256,512][i>>1]
  return chunk(type,fs.readFileSync(path.join(set,'icon_'+size+'x'+size+(i%2?'@2x':'')+'.png')))
})
fs.writeFileSync('assets/hooyar.icns',chunk('icns',Buffer.concat(entries)))
resize(512,'assets/linux.png')
const sizes = [16,20,24,32,40,48,64,96,128,256]
const table = Buffer.alloc(6+sizes.length*16)
table.writeUInt16LE(1,2)
table.writeUInt16LE(sizes.length,4)
let offset = table.length
const icons = sizes.map((size,i) => {
  const temp = path.join(dir, size+'.png')
  resize(size,temp)
  const data = fs.readFileSync(temp)
  const row = 6+16*i
  table[row] = table[row+1] = size%256
  table.writeUInt16LE(1,row+4)
  table.writeUInt16LE(32,row+6)
  table.writeUInt32LE(data.length,row+8)
  table.writeUInt32LE(offset,row+12)
  offset += data.length
  return data
})
fs.writeFileSync('assets/hooyar.ico', Buffer.concat([table,...icons]))
fs.rmSync(dir,{recursive:true})
