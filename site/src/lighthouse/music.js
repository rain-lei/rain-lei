// One score drives both Web Audio and the comb of the open music box.
export const score=[[0,74],[1,81],[2,86],[3.4,90],[4,88],[5,81],[6.5,78],[7.5,83],[9,86],[10.5,81],[11.5,76],[13,79],[14,81],[15.5,74],[15.55,86]];
export const cycle=4.68, beatLength=.26;

// A brief, original music-box figure played only after the visitor winds the key.
export let audio=null;
let melody=null;
export function chime(){
  const Context=window.AudioContext||Reflect.get(window,'webkitAudioContext');if(!Context)return;
  try{
    audio??=new Context();audio.resume().catch(()=>{});
    const now=audio.currentTime;
    if(melody){melody.gain.cancelScheduledValues(now);melody.gain.setTargetAtTime(0,now,.035)}
    const box=melody=audio.createGain();box.gain.value=.175;box.connect(audio.destination);
    for(const [beat,note] of score){
      const start=now+.27+beat*beatLength,frequency=440*2**((note-69)/12);
      for(const [ratio,gain,decay] of [[1,.49,1.32],[2.01,.112,.56],[3.96,.037,.22]]){
        const oscillator=audio.createOscillator(),amp=audio.createGain();
        oscillator.frequency.value=frequency*ratio;
        amp.gain.setValueAtTime(0,start);amp.gain.linearRampToValueAtTime(gain,start+.006);
        amp.gain.exponentialRampToValueAtTime(.00008,start+decay);
        oscillator.connect(amp);amp.connect(box);oscillator.start(start);oscillator.stop(start+decay+.02);
      }
    }
    setTimeout(()=>box.disconnect(),5900);
    return now+.27;
  }catch{/* Audio can be disabled while the mechanical interaction still works. */}
}
