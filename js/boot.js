/* Phones get a short page with the film first, so nobody downloads a desktop game by accident. */
(function(){
  function go(){var p=document.getElementById('phone');if(p)p.remove();['js/track.js','js/main.js'].forEach(function(u){var s=document.createElement('script');s.type='module';s.async=false;s.src=u;document.body.append(s)})}
  var small=Math.min(screen.width,screen.height)<600&&matchMedia('(pointer:coarse)').matches;
  if(!small)return go();
  var L='https://raj-sense.github.io/cloud-kitchen-tycoon/'+(/^#beat=/.test(location.hash)?location.hash:''),d=document.createElement('div'),m=/^#beat=(\d+)\.(-?\d+)/.exec(location.hash);d.id='phone';
  d.innerHTML='<h1>Cloud Kitchen Tycoon</h1><p>'+(m?'A friend scored ₹'+(+m[2]).toLocaleString('en-IN')+' in this week’s kitchen. ':'')+'Run your own kitchen in 16 Indian cities. It is built for a laptop or desktop, so send yourself the link.</p><video src="media/teaser.mp4" poster="media/teaser.jpg" autoplay muted loop playsinline controls></video><button class="b pri big" id="ph-s">Send me the link</button><button class="b" id="ph-g">Try it on this phone (12 MB)</button><small id="ph-m" role="status"></small>';
  document.body.append(d);
  document.getElementById('ph-s').onclick=function(){var t='Cloud Kitchen Tycoon: run your own kitchen in 16 Indian cities. Open it on a laptop.';if(navigator.share)navigator.share({title:'Cloud Kitchen Tycoon',text:t,url:L}).catch(function(){});else location.href='https://wa.me/?text='+encodeURIComponent(t+' '+L)};
  document.getElementById('ph-g').onclick=go;
})();
