// Avoid constructing a temporary JS array of millions of characters at startup.
export function bytesOf(data){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data)
 const text=atob(data),buf=new Uint8Array(text.length)
 for(let i=0;i<buf.length;i++)buf[i]=text.charCodeAt(i)
 return buf
}
