
(async function(){
  async function loadMaterialFragments(){
    const files=['content/material-1.html','content/material-2.html','content/material-3.html'];
    const host=document.getElementById('slideContainer');
    for(const file of files){
      const response=await fetch(file,{cache:'no-cache'});
      if(!response.ok) throw new Error('Tidak dapat memuat '+file);
      host.insertAdjacentHTML('beforeend',await response.text());
    }
  }
  try{await loadMaterialFragments();}
  catch(error){
    const host=document.getElementById('slideContainer');
    if(host) host.innerHTML='<div class="load-error glass" role="alert"><h2>Materi belum dapat dimuat</h2><p>Jalankan website melalui GitHub Pages atau server lokal (bukan dengan membuka index.html langsung).</p><small>'+error.message+'</small></div>';
    return;
  }
  const allSlides=[...document.querySelectorAll('.slide')];
  let slides=allSlides.filter(slide=>slide.dataset.lesson==='1');
  const openLesson1=document.getElementById('openLesson1');
  const openLesson2=document.getElementById('openLesson2');
  const openLesson3=document.getElementById('openLesson3');
  let currentLesson='1';
  const backToMaterials=document.getElementById('backToMaterials');
  const homeFab=document.getElementById('homeFab');
  const nav=document.getElementById('nav'), bottom=document.getElementById('bottom');
  const foot=document.getElementById('foot'), sidebar=document.getElementById('sidebar');
  const progressBar=document.getElementById('progressBar');
  const laser=document.getElementById('laser');
  const blackout=document.getElementById('blackout');
  const pointerToggle=document.getElementById('pointerToggle');
  const fullscreenButton=document.getElementById('fullscreen');
  const settingsPanel=document.getElementById('settingsPanel');
  const settingsToggle=document.getElementById('settingsToggle');
  const settingsFab=document.getElementById('settingsFab');
  const dimRange=document.getElementById('dimRange');
  const dimValue=document.getElementById('dimValue');
  const revealHint=document.getElementById('revealHint');
  const root=document.documentElement;
  let idx=0, soundOn=true, ctx=null, revealMode='auto', revealItems=[], revealedCount=0, mobileSlideSelect=null;

  const digits=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  const soundPatterns={
    nav:{wave:'sine',notes:[740,988],gap:.055,duration:.105,gain:.045},
    hero:{wave:'sine',notes:[523.25,659.25,783.99],gap:.075,duration:.18,gain:.052},
    knowledge:{wave:'sine',notes:[659.25,880,987.77],gap:.055,duration:.13,gain:.045},
    people:{wave:'triangle',notes:[392,493.88,587.33],gap:.07,duration:.16,gain:.048},
    practice:{wave:'triangle',notes:[493.88,659.25],gap:.045,duration:.11,gain:.043},
    chart:{wave:'sine',notes:[783.99,987.77,1174.66],gap:.06,duration:.16,gain:.05},
    warning:{wave:'square',notes:[293.66,246.94],gap:.12,duration:.13,gain:.022},
    table:{wave:'sine',notes:[440,554.37,659.25],gap:.05,duration:.12,gain:.04},
    idea:{wave:'sine',notes:[587.33,783.99,1046.5],gap:.05,duration:.13,gain:.045}
  };

  function playSound(type='nav'){
    if(!soundOn) return;
    try{
      ctx=ctx||(new (window.AudioContext||window.webkitAudioContext)());
      if(ctx.state==='suspended') ctx.resume();
      const p=soundPatterns[type]||soundPatterns.nav;
      const t=ctx.currentTime;
      p.notes.forEach((freq,i)=>{
        const start=t+i*p.gap, osc=ctx.createOscillator(), gain=ctx.createGain();
        osc.type=p.wave; osc.frequency.setValueAtTime(freq,start);
        if(type==='warning') osc.frequency.exponentialRampToValueAtTime(freq*.86,start+p.duration*.8);
        gain.gain.setValueAtTime(.0001,start);
        gain.gain.exponentialRampToValueAtTime(p.gain,start+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,start+p.duration);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(start); osc.stop(start+p.duration+.025);
      });
    }catch(e){}
  }

  function classifySound(el){
    const txt=(el.innerText||el.textContent||'').replace(/\s+/g,' ');
    if(el.classList.contains('hero')) return 'hero';
    if(el.classList.contains('warn')||/خطأ|جريمة|تحذير|لا تنتقد/.test(txt)) return 'warning';
    if(el.querySelector('svg circle')||el.querySelector('.stat')||/٪|٢٠٢٧/.test(txt)) return 'chart';
    if(el.querySelector('table')) return 'table';
    if(/مجموعة|أستاذ|المدرس|العلاقة|حب|الناس/.test(txt)) return 'people';
    if(/تطبيق|ممارسة|تركيب|الأجوبة|الممارسة/.test(txt)) return 'practice';
    if(/أفكار|العصف|تبادل/.test(txt)) return 'idea';
    return el.classList.contains('row')?'practice':'knowledge';
  }

  function collectRevealItems(slide){
    if(slide.classList.contains('lesson2-retention-slide')) return [...slide.querySelectorAll('.retention-col')];
    const candidates=[...slide.querySelectorAll('.hero,.card,.row,.warn,.wrap > .glass,.wrap > div > .glass,svg g[data-sfx]')];
    return candidates.filter(el=>!candidates.some(other=>other!==el&&other.contains(el)));
  }

  function prepareSlide(slide){
    const chartStep=slide.classList.contains('lesson2-retention-slide');
    const isLesson2=slide.classList.contains('lesson2-slide');
    document.body.classList.toggle('chart-step-active',chartStep);

    if(isLesson2 && window.Material2Reveal){
      const pairedStep=(revealMode==='step'||chartStep);
      slide.classList.toggle('lesson2-pair-stepping',pairedStep);
      revealItems=window.Material2Reveal.collect(slide);
      revealedCount=0;
      if(!pairedStep){
        window.Material2Reveal.showAll(revealItems);
        revealedCount=revealItems.length;
      }
      updateFoot();
      return;
    }

    slide.classList.remove('lesson2-pair-stepping');
    revealItems=collectRevealItems(slide);
    revealedCount=0;
    revealItems.forEach((el,i)=>{
      el.classList.add('reveal-item');
      el.classList.remove('revealed');
      el.style.setProperty('--reveal-order',i);
      el.dataset.sfxType=classifySound(el);
      if(revealMode==='auto'&&!chartStep){
        el.classList.add('revealed');
        revealedCount++;
      }
    });
    updateFoot();
  }

  function updateFoot(){
    if(!foot) return;
    const activeSlide=slides[idx];
    const chartStep=!!(activeSlide&&activeSlide.classList.contains('lesson2-retention-slide'));
    const pairedStep=!!(activeSlide&&activeSlide.classList.contains('lesson2-pair-stepping'));
    let label=(idx+1)+' / '+slides.length;
    if(pairedStep){
      const pairTotal=Math.ceil(revealItems.length/2);
      const pairShown=Math.ceil(revealedCount/2);
      label+='  •  '+digits(pairShown)+'/'+digits(pairTotal);
    }else if(revealMode==='step') label+='  •  '+digits(revealedCount)+'/'+digits(revealItems.length);
    foot.textContent=label;

    const chartCount=document.getElementById('retentionStepText');
    if(chartCount&&chartStep) chartCount.textContent=digits(Math.ceil(revealedCount/2))+' / ٦';
    if(revealHint){
      if(pairedStep){
        const nextStep=revealItems[revealedCount];
        const complete=revealedCount>=revealItems.length;
        revealHint.textContent=complete
          ? 'اكتملت البطاقات والترجمات • Semua kartu dan terjemahan telah tampil — tekan Berikutnya untuk melanjutkan'
          : nextStep.stage==='ar'
            ? 'اضغط التالي لإظهار البطاقة والنص العربي • Klik Berikutnya untuk menampilkan kartu dan teks Arab'
            : 'اضغط التالي لإظهار الترجمة الإندونيسية • Klik Berikutnya untuk menampilkan terjemahan Indonesia';
      }else{
        revealHint.textContent=revealMode==='step'
          ? (revealedCount<revealItems.length?'اضغط التالي أو انقر على مساحة الشريحة للكشف عن العنصر التالي':'اكتملت عناصر الشريحة — اضغط التالي للمتابعة')
          : 'جميع العناصر ظاهرة';
      }
    }
    const chartCopy=document.querySelector('.lesson2-retention-slide .retention-step-copy strong');
    const chartSmall=document.querySelector('.lesson2-retention-slide .retention-step-copy small');
    if(chartStep&&chartCopy&&chartSmall){
      const nextStep=revealItems[revealedCount];
      if(revealedCount>=revealItems.length){
        chartCopy.textContent='اكتملت النسب والترجمات الست';
        chartSmall.textContent='Semua persentase dan terjemahan telah ditampilkan.';
      }else if(nextStep.stage==='ar'){
        chartCopy.textContent='تظهر النسبة والعبارة العربية أولاً';
        chartSmall.textContent='Persentase, batang, dan teks Arab muncul lebih dahulu.';
      }else{
        chartCopy.textContent='ثم تظهر الترجمة الإندونيسية';
        chartSmall.textContent='Klik Berikutnya sekali lagi untuk menampilkan terjemahan Indonesia.';
      }
    }
  }

  function go(i){
    if(i<0||i>=slides.length) return;
    slides.forEach((slide,k)=>{
      slide.classList.toggle('on',k===i);
      slide.classList.toggle('prev',k<i);
    });
    [...nav.children].forEach((b,k)=>b.classList.toggle('on',k===i));
    if(mobileSlideSelect) mobileSlideSelect.value=String(i);
    idx=i;
    prepareSlide(slides[idx]);
    if(progressBar) progressBar.style.width=((i+1)/slides.length*100)+'%';
    if(window.lucide) lucide.createIcons();
  }

  function renderLessonNavigation(){
    nav.innerHTML='';
    bottom.innerHTML='';
    slides.forEach((slide,i)=>{
      const b=document.createElement('button');
      b.innerHTML='<span class="num">'+digits(i+1)+'</span><i data-lucide="chevron-left"></i><span class="lbl">'+slide.dataset.title+'</span>';
      b.addEventListener('click',()=>{playSound('nav');go(i);});
      nav.appendChild(b);
    });
    const prevB=document.createElement('button');
    prevB.innerHTML='<i data-lucide="chevron-right"></i>';
    prevB.setAttribute('aria-label','السابق');
    bottom.appendChild(prevB);
    prevB.addEventListener('click',()=>{playSound('nav');hideLastReveal();});

    mobileSlideSelect=document.createElement('select');
    mobileSlideSelect.className='mobile-slide-select';
    mobileSlideSelect.setAttribute('aria-label','اختر الشريحة');
    slides.forEach((slide,i)=>{
      const option=document.createElement('option');
      option.value=String(i);
      option.textContent=(i+1)+' — '+slide.dataset.title;
      mobileSlideSelect.appendChild(option);
    });
    mobileSlideSelect.addEventListener('change',()=>{playSound('nav');go(Number(mobileSlideSelect.value));});
    bottom.appendChild(mobileSlideSelect);

    const nextB=document.createElement('button');
    nextB.innerHTML='<i data-lucide="chevron-left"></i>';
    nextB.setAttribute('aria-label','التالي');
    bottom.appendChild(nextB);
    nextB.addEventListener('click',()=>revealNext());
    if(window.lucide) lucide.createIcons();
  }

  function enterLesson(lessonId='1'){
    currentLesson=String(lessonId);
    slides=allSlides.filter(slide=>slide.dataset.lesson===currentLesson);
    allSlides.forEach(slide=>slide.classList.remove('on','prev'));
    idx=0;
    renderLessonNavigation();
    document.body.classList.remove('home-mode');
    document.body.classList.toggle('lesson3-active',currentLesson==='3');
    if(currentLesson==='3' && screen.orientation && typeof screen.orientation.lock==='function'){
      screen.orientation.lock('landscape').catch(()=>{});
    }
    playSound('hero');
    go(0);
    if(window.lucide) lucide.createIcons();
  }

  function returnToMaterials(){
    playSound('nav');
    document.body.classList.add('home-mode');
    document.body.classList.remove('lesson3-active');
    allSlides.forEach(slide=>slide.classList.remove('on','prev'));
    if(settingsPanel) settingsPanel.hidden=true;
    if(progressBar) progressBar.style.width='0%';
    if(window.lucide) lucide.createIcons();
  }

  if(openLesson1) openLesson1.addEventListener('click',()=>enterLesson('1'));
  if(openLesson2) openLesson2.addEventListener('click',()=>enterLesson('2'));
  if(openLesson3) openLesson3.addEventListener('click',()=>enterLesson('3'));
  [backToMaterials,homeFab].forEach(btn=>btn&&btn.addEventListener('click',returnToMaterials));

  function revealNext(){
    const activeSlide=slides[idx];
    const chartStep=!!(activeSlide&&activeSlide.classList.contains('lesson2-retention-slide'));
    const pairedStep=!!(activeSlide&&activeSlide.classList.contains('lesson2-pair-stepping'));
    if(revealMode!=='step'&&!chartStep&&!pairedStep){playSound('nav');go(idx+1);return;}
    if(revealedCount>=revealItems.length){playSound('nav');go(idx+1);return;}
    const item=revealItems[revealedCount];
    if(item){
      if(pairedStep&&window.Material2Reveal) window.Material2Reveal.show(item);
      else item.classList.add('revealed');
      playSound(item.sfxType||item.dataset?.sfxType||'chart');
      revealedCount++;
      updateFoot();
    }
  }
  function hideLastReveal(){
    const activeSlide=slides[idx];
    const chartStep=!!(activeSlide&&activeSlide.classList.contains('lesson2-retention-slide'));
    const pairedStep=!!(activeSlide&&activeSlide.classList.contains('lesson2-pair-stepping'));
    if((revealMode==='step'||chartStep||pairedStep)&&revealedCount>0){
      revealedCount--;
      const item=revealItems[revealedCount];
      if(item){
        if(pairedStep&&window.Material2Reveal) window.Material2Reveal.hide(item);
        else item.classList.remove('revealed');
      }
      updateFoot();
    }else go(idx-1);
  }

  /* Lesson navigation is rendered dynamically when a material is opened. */

  /* Settings panel */
  function openSettings(){settingsPanel.hidden=false;playSound('nav');}
  function closeSettings(){settingsPanel.hidden=true;}
  [settingsToggle,settingsFab].forEach(btn=>btn&&btn.addEventListener('click',()=>settingsPanel.hidden?openSettings():closeSettings()));
  document.getElementById('closeSettings').addEventListener('click',closeSettings);
  settingsPanel.addEventListener('click',e=>e.stopPropagation());
  document.addEventListener('click',e=>{
    if(!settingsPanel.hidden&&!settingsPanel.contains(e.target)&&!e.target.closest('#settingsToggle,#settingsFab'))closeSettings();
  });
  document.querySelectorAll('[data-theme-choice]').forEach(btn=>btn.addEventListener('click',()=>{
    const theme=btn.dataset.themeChoice;document.body.dataset.theme=theme;
    document.querySelectorAll('[data-theme-choice]').forEach(b=>{const active=b===btn;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
    playSound('nav');
  }));
  document.querySelectorAll('input[name="revealMode"]').forEach(radio=>radio.addEventListener('change',()=>{
    if(!radio.checked)return;
    revealMode=radio.value;
    document.body.classList.toggle('mode-step',revealMode==='step');
    document.body.classList.toggle('mode-auto',revealMode==='auto');
    prepareSlide(slides[idx]);
    playSound('nav');
  }));
  if(dimRange){
    const setDim=()=>{const value=Number(dimRange.value);root.style.setProperty('--dim-level',String(value/100));dimValue.textContent=digits(value)+'٪';};
    dimRange.addEventListener('input',setDim);setDim();
  }

  document.getElementById('toggle').addEventListener('click',()=>{playSound('nav');sidebar.classList.toggle('mini');});
  document.getElementById('sound').addEventListener('click',e=>{
    soundOn=!soundOn;e.currentTarget.innerHTML='<i data-lucide="'+(soundOn?'volume-2':'volume-x')+'"></i>';
    if(window.lucide)lucide.createIcons();if(soundOn)playSound('nav');
  });

  async function toggleFullscreen(){
    try{
      if(!document.fullscreenElement){await document.documentElement.requestFullscreen();if(fullscreenButton)fullscreenButton.innerHTML='<i data-lucide="minimize"></i>';}
      else{await document.exitFullscreen();if(fullscreenButton)fullscreenButton.innerHTML='<i data-lucide="maximize"></i>';}
      if(window.lucide)lucide.createIcons();
    }catch(e){}
  }
  if(fullscreenButton)fullscreenButton.addEventListener('click',toggleFullscreen);
  function togglePointer(){document.body.classList.toggle('pointer-on');if(pointerToggle)pointerToggle.style.background=document.body.classList.contains('pointer-on')?'rgba(127,240,255,.35)':'rgba(255,255,255,.1)';}
  if(pointerToggle)pointerToggle.addEventListener('click',togglePointer);
  addEventListener('pointermove',e=>{if(laser&&document.body.classList.contains('pointer-on')){laser.style.left=e.clientX+'px';laser.style.top=e.clientY+'px';}});
  document.addEventListener('fullscreenchange',()=>{if(fullscreenButton){fullscreenButton.innerHTML='<i data-lucide="'+(document.fullscreenElement?'minimize':'maximize')+'"></i>';if(window.lucide)lucide.createIcons();}});

  document.getElementById('prev').addEventListener('click',()=>{playSound('nav');hideLastReveal()});
  document.getElementById('next').addEventListener('click',()=>revealNext());

  /* Clicking a visible card plays its own classification sound. Clicking the open slide area reveals the next item in step mode. */
  allSlides.forEach(slide=>slide.addEventListener('click',e=>{
    const item=e.target.closest('.reveal-item');
    if(item&&item.classList.contains('revealed')){playSound(item.dataset.sfxType);return;}
    if(revealMode==='step'&&!e.target.closest('button,a,.settings-panel,.settings-fab,.arrow,.bottom,.nav,.tools'))revealNext();
  }));

  /* Keyboard navigation: reveal first, then move to the next slide. */
  addEventListener('keydown',e=>{
    if(e.repeat)return;
    const key=e.key;
    if(settingsPanel&&!settingsPanel.hidden&&key==='Escape'){closeSettings();return;}
    if(['ArrowLeft','PageDown',' ','Enter'].includes(key)){e.preventDefault();revealNext();return;}
    if(['ArrowRight','PageUp','Backspace'].includes(key)){e.preventDefault();hideLastReveal();return;}
    if(key==='Home'){e.preventDefault();playSound('nav');go(0);return;}
    if(key==='End'){e.preventDefault();playSound('nav');go(slides.length-1);return;}
    if(key.toLowerCase()==='f'){e.preventDefault();toggleFullscreen();return;}
    if(key.toLowerCase()==='p'){e.preventDefault();togglePointer();return;}
    if(key.toLowerCase()==='b'){e.preventDefault();blackout.classList.toggle('on');return;}
    if(key.toLowerCase()==='s'){e.preventDefault();settingsPanel.hidden?openSettings():closeSettings();return;}
    if(key==='Escape'&&blackout.classList.contains('on')){blackout.classList.remove('on');return;}
  });
  let wheelLock=0;
  addEventListener('wheel',e=>{
    if(document.body.classList.contains('home-mode'))return;
    if(settingsPanel&&!settingsPanel.hidden)return;
    if(Date.now()<wheelLock||Math.abs(e.deltaY)<25)return;
    wheelLock=Date.now()+550;
    if(e.deltaY>0)revealNext();else hideLastReveal();
  },{passive:true});
  let tx=null;addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
  addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(document.body.classList.contains('home-mode'))return;if(Math.abs(dx)>50){if(dx>0)hideLastReveal();else revealNext();}});

  /* Background parallax and magnetic hover effect */
  addEventListener('pointermove',e=>{
    const x=(e.clientX/innerWidth)*2-1,y=(e.clientY/innerHeight)*2-1;
    root.style.setProperty('--px',x.toFixed(3));root.style.setProperty('--py',y.toFixed(3));
    document.querySelectorAll('.mag').forEach(el=>{
      const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy);
      if(d<140)el.style.transform='translate('+(dx*.12).toFixed(1)+'px,'+(dy*.12).toFixed(1)+'px)';else el.style.transform='';
    });
  });

  document.body.classList.add('mode-auto','home-mode');
  if(window.lucide)lucide.createIcons();
  if('serviceWorker' in navigator && location.protocol!=='file:'){navigator.serviceWorker.register('./service-worker.js').catch(()=>{});}
})();
