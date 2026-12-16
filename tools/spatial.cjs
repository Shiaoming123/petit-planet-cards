// Offline, dependency-free muxer for the two one-frame MP4s produced by
// export.cjs. The HEVC encoder is supplied by the local FFmpeg installation.
// Only handles these known fixed-size, single-sample, 8-bit 4:2:0 streams.
const fs=require('node:fs')
const {spawnSync}=require('node:child_process')
const concat=(...parts)=>Buffer.concat(parts.map(p=>Buffer.isBuffer(p)?p:Buffer.from(p,'ascii')))
const uint=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
const short=n=>{const b=Buffer.alloc(2);b.writeUInt16BE(n);return b}
const bytes=(...v)=>Buffer.from(v)
function box(name,...data){
  const body=concat(...data)
  return concat(uint(body.length+8),name,body)
}
const full=(name,...data)=>box(name,uint(0),...data)
function packStereo(left,right,width,height) {
  const ftyp=box('ftyp','heic',uint(0),'mif1','heic','miaf')
  const hdlr=full('hdlr',uint(0),'pict',Buffer.alloc(13))
  const pitm=full('pitm',short(1))
  const info=(id,label)=>box('infe',uint(2<<24),short(id),short(0),'hvc1',label,'\0')
  const iinf=full('iinf',short(2),info(1,'Left'),info(2,'Right'))
  const location=(id,start,length)=>concat(short(id),short(0),short(1),uint(start),uint(length))
  const iloc=offset=>full('iloc',bytes(0x44,0),short(2),
    location(1,offset,left.data.length),location(2,offset+left.data.length,right.data.length))
  // HEIF stereo pair. The order in 'ster' is left eye, then right eye.
  const grpl=box('grpl',full('ster',uint(3),uint(2),uint(1),uint(2)))
  const camera=(id,...payload)=>box('uuid',Buffer.from(id,'hex'),...payload)
  // Parallel virtual pinholes, principal point in the centre, 60° horizontal
  // field of view, 19.2 mm baseline. Coordinates use micrometres.
  const fx=.5/Math.tan(Math.PI/6)
  const cmin=camera('22cc04c7d6d94e079d904eb6ecbaf3a3',uint(30<<8),
    uint(Math.round(fx*2**30)),uint(2**29),uint(2**29))
  const cmex=x=>camera('4363e9145b7d4aab97aebea69803b434',uint(0x11),uint(x))
  const disparity=camera('de22508536cb436587432f8705e7c78a',uint(0))
  const ipco=box('ipco',
    full('ispe',uint(width),uint(height)),
    full('pixi',bytes(3,8,8,8)),
    box('colr','nclx',short(1),short(13),short(1),bytes(0)),
    left.config,right.config,cmin,cmex(-9600),cmex(9600),disparity)
  const link=(id,config,extrinsics)=>concat(short(id),bytes(7,0x81,2,0x83,0x80+config,6,extrinsics,9))
  const ipma=full('ipma',uint(2),link(1,4,7),link(2,5,8))
  const meta=at=>full('meta',hdlr,pitm,iloc(at),iinf,box('iprp',ipco,ipma),grpl)
  const start=ftyp.length+meta(0).length+8
  return concat(ftyp,meta(start),box('mdat',left.data,right.data))
}
function encodePair(tmp,dest,width,height) {
  const encoder=['-c:v','libx265','-pix_fmt','yuv420p','-preset','fast','-crf','16',
    '-x265-params','log-level=error:pools=4:frame-threads=1:info=0:repeat-headers=0',
    '-vf','scale=out_range=tv:out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709',
    '-color_trc','iec61966-2-1','-tag:v','hvc1','-frames:v','1']
  const proc=spawnSync('ffmpeg',['-v','error','-y','-i',tmp+'-L.png','-i',tmp+'-R.png',
    '-map','0:v',...encoder,tmp+'-L.mp4',
    '-map','1:v',...encoder,tmp+'-R.mp4',
    '-filter_complex','[0:v][1:v]hstack=inputs=2[pair]','-map','[pair]',
    '-c:v','mjpeg','-q:v','2','-pix_fmt','yuvj444p','-frames:v','1',dest+'.jpg'
  ],{windowsHide:true})
  if(proc.error||proc.status!==0)throw proc.error||Error(proc.stderr.toString())
  const stream=side=>{
    const file=fs.readFileSync(tmp+'-'+side+'.mp4')
    const chunk=(name,start=0)=>{
      const p=file.indexOf(name,start)-4
      if(p<0)throw Error('No '+name)
      const len=file.readUInt32BE(p)
      if(len<8||p+len>file.length)throw Error('Bad '+name)
      return file.subarray(p,p+len)
    }
    const data=chunk('mdat').subarray(8)
    const config=chunk('hvcC',file.indexOf('moov'))
    if((config[29]&3)!==3)throw Error('Unexpected HEVC NAL length size')
    let off=0
    while(off<data.length)off+=4+data.readUInt32BE(off)
    if(off!==data.length)throw Error('Invalid sample')
    return {config,data}
  }
  fs.writeFileSync(dest+'.heic',packStereo(stream('L'),stream('R'),width,height))
}
module.exports={encodePair}
