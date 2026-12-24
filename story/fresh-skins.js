// three.js marks a skeleton as updated in the shadow pass, after the frame number has moved on. When the next
// frame draws no shadows it skips that skeleton and shows the pose from one frame earlier. Films cut between
// places, so a character could vanish for the first frame of a shot. A new number before each render prevents it.
export function freshSkins(renderer){
 const render=renderer.render
 renderer.render=function(scene,camera){renderer.info.render.frame++;return render.call(renderer,scene,camera)}
 return renderer
}
