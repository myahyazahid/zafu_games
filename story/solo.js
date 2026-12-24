import * as T from 'three'
import {freshSkins} from './fresh-skins.js'

// Host for a chapter exported on its own. It keeps its own save key and end screen.
export function solo(){
 return {
  campaign:false,quality:1,muted:false,store:localStorage,
  renderer:freshSkins(new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:false,powerPreference:'high-performance'})),
  audio:()=>new AudioContext(),
  frame:fn=>requestAnimationFrame(fn),
  warm(scene,camera){this.renderer.compile(scene,camera)},
  open:()=>true,leave:()=>false,title:()=>false,options(){}
 }
}
