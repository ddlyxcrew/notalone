/************ НАСТРОЙКИ ************/
const WEATHER_API_KEY = https://api.open-meteo.com/v1/forecast?latitude=55.0344&longitude=82.9434&hourly=temperature_2m,rain&timezone=Europe%2FMoscow;

/************ DOM ************/
const step1 = document.getElementById("step-1");
const step2 = document.getElementById("step-2");
const count = document.getElementById("count");
const text = document.getElementById("text");
const hiddenBtn = document.getElementById("hidden-btn");
const lastSeen = document.getElementById("last-seen");
const presence = document.getElementById("presence");
const shareBtn = document.getElementById("share-btn");

/************ SHARE MODE ************/
const params = new URLSearchParams(window.location.search);
if (params.has("share")) document.body.classList.add("share");

/************ ТЕМА ************/
function isNight() {
  const h = new Date().getHours();
  return h >= 0 && h < 5;
}
document.body.className = isNight() ? "night" : "day";

/************ ПРИСУТСТВИЕ ************/
let currentHere = isNight()
  ? Math.floor(2 + Math.random() * 6)
  : Math.floor(6 + Math.random() * 18);

function updatePresence() {
  const delta = Math.random() > 0.5 ? 1 : -1;
  currentHere = Math.max(1, currentHere + delta);
  presence.innerText = `Сейчас здесь ${currentHere} человек`;
}
updatePresence();
setInterval(updatePresence, 6000 + Math.random() * 4000);

/************ ДАННЫЕ ************/
const data = {
  emptiness:{min:18000,max:52000,text:"Иногда тишина внутри — это не пустота, а пространство."},
  anxiety:{min:25000,max:76000,text:"Тревога — реакция на ускорившийся мир."},
  speed:{min:32000,max:89000,text:"Ты не обязан успевать за всем."},
  strangeness:{min:14000,max:41000,text:"Мир странный, но в этом есть смысл."},
  nostalgia:{min:12000,max:38000,text:"Ты скучаешь не по прошлому, а по себе в нём."}
};

const hiddenFeels = [
  {min:9000,max:24000,text:"Ты между этапами. Это важно."},
  {min:7000,max:18000,text:"Редкий момент ясности."},
  {min:6000,max:15000,text:"Ты смотришь чуть со стороны."}
];

const forbiddenScreen = {
  chance: 0.03,
  min:3000,
  max:9000,
  text:"Некоторые ощущения не принято формулировать."
};

const silenceScreen = {
  min:4000,
  max:12000,
  text:"Когда ты долго ничего не делаешь, мир начинает говорить сам."
};

/************ ПОГОДА ************/
let weatherMood = "";

navigator.geolocation?.getCurrentPosition(pos => {
  fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&appid=${WEATHER_API_KEY}&units=metric&lang=ru`)
    .then(r=>r.json())
    .then(w=>{
      const m = w.weather[0].main;
      if (m.includes("Rain")) weatherMood = "Дождь усиливает это ощущение.";
      if (m.includes("Clear")) weatherMood = "Даже при ясном небе это чувствуется.";
      if (m.includes("Cloud")) weatherMood = "Облачность делает это глубже.";
    });
});

/************ ЧИСЛО ************/
function animateNumber(start,end) {
  let c=start;
  const step=Math.max(1,Math.floor((end-start)/120));
  const i=setInterval(()=>{
    c+=step;
    count.innerText=`Прямо сейчас ${c.toLocaleString("ru-RU")} человек чувствуют то же самое.`;
    if(c>=end){count.innerText=`Прямо сейчас ${end.toLocaleString("ru-RU")} человек чувствуют то же самое.`;clearInterval(i);}
  },40);
}

/************ ЛОГ ************/
function saveLastSeen(type){
  localStorage.setItem("lastSeen",JSON.stringify({type,time:Date.now()}));
}
const last=JSON.parse(localStorage.getItem("lastSeen"));
if(last){
  const min=Math.floor((Date.now()-last.time)/60000);
  lastSeen.innerText=`Последний раз здесь были ${min} мин назад`;
}

/************ ПОКАЗ ************/
function show(info,type){
  const end=Math.floor(info.min+Math.random()*(info.max-info.min));
  animateNumber(Math.floor(end*0.7),end);
  text.innerText=info.text+(weatherMood?" "+weatherMood:"");
  step1.classList.add("hidden");
  step2.classList.remove("hidden");
  saveLastSeen(type);
}

/************ ТИШИНА ************/
let silenceTimer,triggered=false;
function startSilence(){
  if(!isNight())return;
  silenceTimer=setTimeout(()=>{
    if(!triggered){triggered=true;show(silenceScreen,"silence");}
  },30000);
}
function resetSilence(){
  clearTimeout(silenceTimer);
  startSilence();
}
["click","mousemove","keydown","touchstart","scroll"].forEach(e=>document.addEventListener(e,resetSilence));
startSilence();

/************ СОБЫТИЯ ************/
document.querySelectorAll("[data-feel]").forEach(b=>{
  b.onclick=()=>{
    if(isNight()&&Math.random()<forbiddenScreen.chance){
      show(forbiddenScreen,"forbidden");
    }else{
      show(data[b.dataset.feel],b.dataset.feel);
    }
  };
});

hiddenBtn.onclick=()=>{
  const f=hiddenFeels[new Date().getDate()%hiddenFeels.length];
  show(f,"hidden");
};

shareBtn.onclick=()=>{
  navigator.clipboard.writeText(location.origin+location.pathname+"?share");
  shareBtn.innerText="Ссылка скопирована";
};