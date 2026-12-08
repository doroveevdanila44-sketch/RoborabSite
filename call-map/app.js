"use strict";
/*
 * Все тексты и переходы редактируются здесь.
 * Чтобы заменить имя продавца, оставляйте placeholder "(Имя)".
 * Весь сценарий работает без сервера и сторонних библиотек.
 */
const STEPS = {
 start: {
  title:"Начало звонка",category:"ПЕРВОЕ КАСАНИЕ",section:0,
  intro:"Общее начало для звонка на номер агентства.",
  speeches:[["(Имя)","Алло, добрый день! Это (Имя). Удобно говорить?"]],
  choices:[["Да, удобно","director_search",true],["Сейчас неудобно","call_later"]]
 },
 director_search: {
  title:"Связь с директором",category:"КВАЛИФИКАЦИЯ",section:0,
  intro:"Вначале всегда задаём вопрос о директоре, даже если не знаем, кто ответил.",
  speeches:[["(Имя)","Подскажите, как мне связаться с директором? Хочу обсудить сокращение времени на обработку броней и текучки кадров."]],
  choices:[["Отвечает менеджер","manager",true],["«Я директор»","director",true],["«А вы кто?»","who_are_you"],["Не соединяют","call_later"]]
 },
 manager: {
  title:"Разговор с менеджером",category:"ВЫХОД НА ДИРЕКТОРА",section:1,
  intro:"Не перегружаем деталями, просим соединить с ответственным.",
  speeches:[["(Имя)","Хочу переговорить с директором по вопросу экономии денег и времени на обработке броней и сокращения текучки кадров. Мы помогаем освободить менеджеров от однотипных вопросов гостей, чтобы было больше времени на заявки и продажи.\n\nПонимаем, что в сезон сотрудников нужно больше, а вне сезона — меньше. Агент помогает сглаживать нагрузку и снижать потребность в постоянном найме.\n\nМожете соединить с директором или подсказать его рабочий контакт?"]],
  choices:[["Соединяют с директором","director",true],["Предлагают отправить информацию","presentation"],["«Кто вы?»","who_are_you"],["Нужно перезвонить","call_later"]]
 },
 director: {
  title:"Директор на линии",category:"ВЫЯВЛЕНИЕ ПОТРЕБНОСТИ",section:2,
  intro:"Не повторяем «звоню по вопросу…» — сразу переходим к боли.",
  speeches:[["(Имя)","Отлично! Подскажите, актуально ли вам сократить рутину менеджера или администратора и текучку кадров?\n\nИмею в виду однотипные вопросы гостей: свободные даты, правила проживания, время заезда. В сезон сотрудников требуется много, вне сезона — меньше. Мы хотим помочь вам меньше зависеть от сезонного найма и обучения новых людей."]],
  choices:[["Да, актуально","solution",true],["А как вы это предлагаете?","solution",true],["Не актуально","not_relevant"],["«Кто вы?»","who_are_you"]]
 },
 solution: {
  title:"Что предлагаем",category:"ПРЕЗЕНТАЦИЯ РЕШЕНИЯ",section:3,
  intro:"Конкретно объясняем пользу и сценарий агента.",
  speeches:[["(Имя)","Моя команда готова предложить вам систему, которая сама общается с гостями, проверяет свободные даты по календарю и объясняет ваши правила и регламенты. Например, условия заезда после десяти вечера, проживания с животными или дополнительные услуги.\n\nЭто голосовой и чат-агент. Он берёт на себя повторяющиеся обращения, а нестандартные вопросы при необходимости передаёт менеджеру.\n\nМы разбираемся с вашими площадками и календарём. Где интеграция технически доступна — подключаем напрямую; где есть ограничения, настраиваем подходящий альтернативный сценарий, даже если сейчас брони ведутся вручную."]],
  note:"Подключение к каждой площадке и право создавать бронь подтверждаем отдельно: они зависят от API, тарифа и разрешений сервиса.",
  choices:[["«Как это работает?»","how",true],["«Сколько стоит?»","price",true],["«Отправьте презентацию»","price"],["«А если всё сломается?»","outage"]]
 },
 how: {
  title:"Как работает агент",category:"ОТВЕТ НА ВОПРОС",section:3,
  intro:"Если клиенту интересна механика работы.",
  speeches:[["(Имя)","Это не обычный робот-автоответчик. Нейросетевой агент понимает контекст, консультирует по вашим правилам и отвечает на вопросы гостей. По телефону он может говорить естественным синтезированным голосом с живыми интонациями.\n\nВ личном кабинете можно видеть историю звонков, переписку, результаты общения и обращения, которым нужен менеджер.\n\nПример нашего работающего чат-агента можно посмотреть на roborab.com: он проводит диагностику запросов и консультирует по нашим услугам. Для вашего агентства настраиваются ваши регламенты."]],
  choices:[["«Интересно, а цена?»","price",true],["«Отправьте презентацию»","price"],["«А площадки?»","calendar"],["Продолжить предложение","solution"]]
 },
 calendar: {
  title:"Площадки и календарь",category:"ОТВЕТ НА ВОПРОС",section:3,
  intro:"Не обещаем универсальные интеграции без проверки.",
  speeches:[["(Имя)","Сначала уточняем, где вы ведёте брони — Bnovo, RealtyCalendar или другая система — и какой у вас тариф. Затем проверяем доступные интеграции и возможность нужного действия: посмотреть даты, отправить ссылку или оформить бронь.\n\nЕсли внешняя система не поддерживает требуемое действие, предложим рабочий альтернативный процесс, а не будем обещать невозможное."]],
  choices:[["Стоимость","price",true],["Вернуться к предложению","solution"]]
 },
 price: {
  title:"Стоимость внедрения",category:"ЦЕНОВОЙ ФИЛЬТР",section:4,
  intro:"Озвучиваем стартовую цену до отправки презентации, чтобы не тратить время впустую.",
  speeches:[["(Имя)","Замечательно! Перед отправкой презентации хочу сразу сориентировать вас по стоимости, чтобы мы понимали, подходим ли друг другу.\n\nВнедрение начинается от 109 000 рублей. Это разовая оплата за разработку, настройку и запуск. Итог зависит от конфигурации, которая будет полезна именно вам.\n\nДополнительно есть ежемесячное обслуживание — от 7 000 рублей. Это именно обслуживание, не подписка на систему. Также отдельно оплачиваются ресурсы для её работы: сервер, голос, языковая модель и, если нужна, телефония."]],
  choices:[["«А что входит в ежемесячные расходы?»","monthly",true],["«А если всё сломается?»","outage"],["Хорошо, отправьте презентацию","presentation",true],["«Слишком дорого»","not_relevant"]]
 },
 monthly: {
  title:"Пример ежемесячных расходов",category:"РАСЧЁТ ЗАТРАТ",section:4,
  intro:"Пример при условии, что агент разговаривает около часа в день на протяжении месяца.",
  speeches:[["(Имя)","Агенту, как и сотруднику, нужны ресурсы для работы. Вместо офиса и рабочего места — сервер и сервисы обработки речи.\n\nПредварительный пример на месяц: сервер — около 5 000 рублей, качественный голос — около 10 000, языковая модель — около 5 000, наше сопровождение — от 7 000.\n\nИтого ориентировочно от 27 000 рублей в месяц при такой нагрузке. Работаем в том числе с DeepSeek Pro. Фактический расход рассчитывается по реальному трафику, выбранному голосу и интеграциям."]],
  note:"27 000 ₽ — иллюстративный расчёт, а не гарантированная стоимость или публичный тариф. Телефония и другие услуги могут оплачиваться отдельно.",
  choices:[["«А если система упадёт?»","outage"],["Отправить презентацию","presentation",true],["Вернуться к цене","price"]]
 },
 outage: {
  title:"Если система перестанет работать",category:"РАБОТА С ВОЗРАЖЕНИЕМ",section:4,
  intro:"Не обещаем абсолютную безотказность.",
  speeches:[["(Имя)","Непредвиденные ситуации бывают и с обычными менеджерами: сотрудник может заболеть или не выйти на смену. С цифровым агентом тоже возможны технические сбои, поэтому мы предусмотрели обслуживание.\n\nМы следим за работой системы, разбираемся с неполадками, восстанавливаем работу и при необходимости дообучаем агента — своего рода техническая реанимация.\n\nЧтобы во время сбоя не потерять брони, отдельно согласуем резервный сценарий, например передачу звонков живому менеджеру, если это поддерживает телефония."]],
  note:"Конкретные сроки реагирования и гарантии фиксируются в договоре. Не следует обещать 100% доступность или восстановление без условий.",
  choices:[["Хорошо, отправьте информацию","presentation",true],["Стоимость","price"],["Как это устроено?","how"]]
 },
 presentation: {
  title:"Отправка презентации",category:"СОГЛАСОВАНИЕ КАНАЛА",section:5,
  intro:"Если собеседник предлагает почту — мягко предлагаем мессенджер.",
  speeches:[["Клиент","Отправьте на почту. Мы посмотрим и свяжемся."],["(Имя)","Замечательно! Давайте, может быть, лучше отправлю в мессенджер? Письма иногда попадают в спам. Telegram, WhatsApp или Max — куда удобнее?\n\nОтправлю PDF: там описание решения, пример интерфейса и стартовая стоимость.\n\nПодскажите, если сейчас есть немного времени, могу задать несколько вопросов? Чтобы при следующем разговоре мы уже могли предметно обсудить стоимость и понять, подходим ли друг другу."]],
  choices:[["Можно задать вопросы","brief",true],["Нет времени — согласовать звонок","call_later"],["«А сколько стоит?»","price"]]
 },
 brief: {
  title:"Короткий бриф",category:"СБОР ВВОДНЫХ",section:6,
  intro:"Вопросы задаём по одному, уже известные ответы пропускаем. Отметки ниже — только личный чек-лист, сведения о клиентах не отправляются.",
  speeches:[["(Имя)","Тогда задам несколько коротких вопросов — они помогут подобрать конфигурацию и оценить стоимость."]],
  choices:[["Бриф пройден — назначить созвон","close",true],["Вернуться к презентации","presentation"]]
 },
 close: {
  title:"Договорённость о созвоне",category:"ЗАКРЫТИЕ ЗВОНКА",section:7,
  intro:"Фиксируем конкретный день и время, а также имя собеседника.",
  speeches:[["(Имя)","Замечательно, благодарю за ответы. Теперь у меня есть основные вводные для предварительной оценки.\n\nПодскажите, когда мне будет удобно с вами связаться, чтобы обсудить стоимость? Так мы сразу поймём, подходим ли друг другу, и не будем тратить ваше и моё время впустую.\n\nИ подскажите, как могу к вам обращаться?\n\nБлагодарю за уделённое время. Тогда отправляю презентацию и связываемся в согласованное время. До свидания!"]],
  choices:[["Новый звонок","start",true],["Открыть красный вопрос","__case"]]
 },
 who_are_you: {
  title:"«Кто вы?»",category:"КТО ЗВОНИТ",section:1,
  intro:"Коротко называем команду и пользу, затем возвращаемся к директору.",
  speeches:[["(Имя)","Я менеджер команды ROBORAB. Мы помогаем агентствам посуточной аренды экономить время и деньги на обработке броней, разгружать сотрудников от повторяющихся вопросов гостей и снижать зависимость от текучки кадров.\n\nЗанимаемся голосовыми и чат-агентами, CRM-системами и другими цифровыми решениями."]],
  choices:[["Как связаться с директором?","director_search",true],["Если уже директор — дальше","director"]]
 },
 call_later: {
  title:"Сейчас неудобно",category:"ПЕРЕЗВОНИТЬ",section:0,
  intro:"Не удерживаем собеседника, договариваемся о следующем касании.",
  speeches:[["(Имя)","Понимаю. Подскажите, когда будет удобно перезвонить, чтобы коротко обсудить автоматизацию обработки броней и сокращение сезонной нагрузки на менеджеров?"]],
  choices:[["Вернуться к началу","start",true],["Если вышли на директора","director"]]
 },
 not_relevant: {
  title:"«Пока не актуально»",category:"РАБОТА С ВОЗРАЖЕНИЕМ",section:2,
  intro:"Один уточняющий вопрос вместо давления.",
  speeches:[["(Имя)","Понимаю. Подскажите, у вас уже автоматизированы ответы на типовые вопросы гостей, или просто сейчас нет необходимости что-то менять?\n\nЕсли удобнее, могу отправить короткий PDF без обязательств — посмотрите, когда будет актуально."]],
  choices:[["Интересно узнать решение","solution",true],["Отправить короткую информацию","presentation"],["Вежливо завершить","close"]]
 }
};
const NAV = [
 ["Первое касание","start"],["Менеджер","manager"],["Директор","director"],
 ["Решение","solution"],["Стоимость","price"],["Презентация","presentation"],
 ["Бриф","brief"],["Следующий звонок","close"]
];
const BRIEF = [
 ["Количество объектов","Сколько объектов сейчас находится в управлении?"],
 ["Календарь и тариф","В какой системе ведёте брони — Bnovo, RealtyCalendar или другой? Какой тариф подключён?"],
 ["Площадки и подписки","Где размещаете объявления и принимаете брони? Какими сервисами и подписками пользуетесь?"],
 ["Прямое бронирование и сайт","Есть ли собственный сайт и прямые брони, или заявки приходят через площадки?"],
 ["Формат агента","Хотите ответы в чатах, приём голосовых звонков или оба канала?"],
 ["Нужные действия","Агент должен просто назвать даты, отправить ссылку или также помогать оформить бронь?"],
 ["Нагрузка и команда","Сколько примерно обращений в день? Кто отвечает гостям в сезон и вне сезона?"],
 ["Цель и ожидаемый результат","Что приоритетнее: меньше рутины, сокращение текучки и сезонного найма, меньше пропущенных обращений или рост продаж?"]
];
const CASE_PARAS = [
 "Да, конкретно с агентствами посуточной аренды мы начинаем работать только сейчас. В разговорах об их сайтах мы увидели одну суперважную задачу: менеджеры тратят много времени на повторяющиеся вопросы гостей. Поэтому решили запустить новое направление — голосовых и чат-агентов, которые освобождают время команды для заявок и продаж.",
 "Другие наши проекты — это CRM, ERP, веб-разработка, сайты и приложения. В общем, мы создаём digital-среду, проектируем и развиваем её. Работали с HoReCa, сервисами по ремонту техники и косметологическими клиниками.",
 "Честно сказать, команда у нас небольшая, компания молодая, но я считаю, что для вас это преимущество. Проектов пока немного, именно поэтому мы можем дать вам гиперфокус, подробно разобраться в процессах, регламентах и достичь лучшего результата.",
 "У крупной опытной компании из-за высокой нагрузки может возникнуть дефокус, и нюансы рискуют остаться без внимания. Мы же сосредотачиваемся на деталях и тем самым снижаем риски таких недосмотров. Нам важно нарабатывать имя именно результатами своей работы."
];
const FAQ = {
 case: {title:"У вас уже есть такой проект?",label:"КРАСНЫЙ ВОПРОС / КЕЙСЫ",
 paragraphs:CASE_PARAS, extra:{title:"Пример работы чат-агента",text:"Пример нашего чат-агента уже сейчас можно посмотреть на сайте ROBORAB. Он проводит диагностику запросов, собирает резюме и консультирует по нашим продуктам. Механика аналогичная: для вашего агентства такой агент сможет объяснять гостям правила проживания, условия заезда после 22:00 и другие регламенты.",href:"https://roborab.com/"}},
 who: {title:"Кто вы?",paragraphs:[STEPS.who_are_you.speeches[0][1]]},
 how: {title:"Как это работает?",paragraphs:[STEPS.how.speeches[0][1]]},
 outage: {title:"А если всё сломается?",paragraphs:[STEPS.outage.speeches[0][1]]},
 money: {title:"Во сколько это обойдётся?",paragraphs:[STEPS.price.speeches[0][1],STEPS.monthly.speeches[0][1]]},
 platforms: {title:"Подключитесь к нашим площадкам?",paragraphs:[STEPS.calendar.speeches[0][1]]}
};
const state={current:"start",history:[],brief:new Set(),modal:null};
const byId=id=>document.getElementById(id);
const $nav=byId("stage-nav"),$body=byId("stage-body"),$choices=byId("stage-choices");
const $brief=byId("brief-list"),$note=byId("stage-note"),$modal=byId("modal");
function el(tag,className,textValue){
 const node=document.createElement(tag);
 if(className)node.className=className;
 if(textValue!==undefined)node.textContent=textValue;
 return node;
}
function go(id){
 if(id==="__case"){openModal("case");return}
 if(!STEPS[id])return;
 if(id!==state.current)state.history.push(state.current);
 state.current=id;
 render();
 if(window.matchMedia("(max-width: 750px)").matches)byId("stage-title").scrollIntoView({behavior:"smooth",block:"start"});
}
function renderNav(){
 $nav.replaceChildren();
 NAV.forEach((item,i)=>{
  const b=el("button","nav-item"+(STEPS[state.current].section===i?" active":""),"");
  b.type="button";b.setAttribute("aria-current",STEPS[state.current].section===i?"step":"false");
  b.append(el("span","nav-index",String(i+1).padStart(2,"0")),el("span","",item[0]));
  b.addEventListener("click",()=>go(item[1]));$nav.append(b);
 });
}
function render(){
 const st=STEPS[state.current];
 renderNav();
 byId("progress").textContent=String(st.section+1).padStart(2,"0")+" / 08";
 byId("stage-category").textContent=st.category;
 byId("stage-title").textContent=st.title;
 byId("stage-intro").textContent=st.intro;
 $body.replaceChildren();
 st.speeches.forEach(s=>{
  const block=el("div","speech "+(s[0]==="Клиент"?"client":"seller"));
  block.append(el("div","speech-label",s[0]),el("p","speech-text",s[1]));$body.append(block);
 });
 $note.hidden=!st.note;
 $note.textContent=st.note||"";
 $brief.hidden=state.current!=="brief";
 if(state.current==="brief")renderBrief();
 $choices.replaceChildren();
 st.choices.forEach(c=>{
  const button=el("button","choice"+(c[2]?" primary":""),"");
  button.type="button";button.append(el("span","",c[0]),el("span","arrow","→"));
  button.addEventListener("click",()=>go(c[1]));$choices.append(button);
 });
 byId("go-back").disabled=state.history.length===0;
}
function renderBrief(){
 $brief.replaceChildren();
 const summary=el("div","brief-progress","Отмечено вопросов: "+state.brief.size+" из "+BRIEF.length);
 $brief.append(summary);
 BRIEF.forEach((question,i)=>{
  const lab=el("label","brief-row","");
  const box=el("input");box.type="checkbox";box.checked=state.brief.has(i);
  box.addEventListener("change",()=>{if(box.checked)state.brief.add(i);else state.brief.delete(i);summary.textContent="Отмечено вопросов: "+state.brief.size+" из "+BRIEF.length});
  const text=el("div");text.append(el("strong","",String(i+1)+". "+question[0]),el("span","",question[1]));
  lab.append(box,text);$brief.append(lab);
 });
}
function toast(msg){
 const t=byId("toast");t.textContent=msg;t.classList.add("show");
 clearTimeout(toast.timeout);toast.timeout=setTimeout(()=>t.classList.remove("show"),2000);
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);toast("Текст скопирован")}
 catch(err){
  const a=el("textarea");a.value=text;document.body.append(a);a.select();
  const ok=document.execCommand("copy");a.remove();toast(ok?"Текст скопирован":"Копирование недоступно");
 }
}
function currentText(){
 const st=STEPS[state.current];let str=st.title+"\n\n"+st.speeches.map(s=>s[0]+":\n"+s[1]).join("\n\n");
 if(state.current==="brief")str+="\n\n"+BRIEF.map((q,i)=>(i+1)+". "+q[0]+": "+q[1]).join("\n");
 if(st.note)str+="\n\nПримечание: "+st.note;
 return str;
}
function allText(){
 let list="ROBORAB — СХЕМА ЗВОНКА\n\n";
 Object.keys(STEPS).forEach(k=>{list+=STEPS[k].title+"\n"+STEPS[k].speeches.map(s=>s[0]+": "+s[1]).join("\n")+"\n\n"});
 list+="БРИФ\n"+BRIEF.map((q,i)=>(i+1)+". "+q[0]+": "+q[1]).join("\n")+"\n\n";
 list+="КРАСНЫЙ ВОПРОС\n"+CASE_PARAS.join("\n\n")+"\n"+FAQ.case.extra.text;
 return list;
}
function openModal(key){
 const cfg=FAQ[key];
 if(!cfg)return;
 state.modal=key;$modal.hidden=false;
 byId("modal-label").textContent=cfg.label||"БЫСТРЫЙ ОТВЕТ / ПОДСКАЗКА";
 byId("modal-title").textContent=cfg.title;
 const container=byId("modal-body");container.replaceChildren();
 cfg.paragraphs.forEach(s=>container.append(el("p","",s)));
 if(cfg.extra){
  container.append(el("hr"),el("h3","",cfg.extra.title),el("p","",cfg.extra.text));
  const a=el("a","", "Посмотреть пример на ROBORAB ↗");
  a.href=cfg.extra.href;a.target="_blank";a.rel="noopener noreferrer";container.append(a);
 }
 byId("modal-copy").onclick=()=>copy(cfg.paragraphs.join("\n\n")+(cfg.extra?"\n\n"+cfg.extra.title+"\n"+cfg.extra.text+" "+cfg.extra.href:""));
 byId("modal-close").focus();
}
function closeModal(){state.modal=null;$modal.hidden=true;byId("case-open").focus()}
[["Кто вы?","who"],["Как это работает?","how"],["А если всё сломается?","outage"],["Стоимость","money"],["Площадки и календарь","platforms"]].forEach(item=>{
 const b=el("button","faq-btn","");b.type="button";
 b.append(el("span","",item[0]),el("span","","↗"));
 b.addEventListener("click",()=>openModal(item[1]));byId("faq-shortcuts").append(b);
});
byId("case-open").addEventListener("click",()=>openModal("case"));
byId("modal-close").addEventListener("click",closeModal);
$modal.addEventListener("click",e=>{if(e.target===$modal)closeModal()});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&!$modal.hidden){e.preventDefault();closeModal()}
 if(e.key==="Tab"&&!$modal.hidden){
  const focusable=Array.from($modal.querySelectorAll("button,a[href]"));
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
});
byId("copy-current").addEventListener("click",()=>copy(currentText()));
byId("all-script").addEventListener("click",()=>copy(allText()));
byId("restart").addEventListener("click",()=>{state.current="start";state.history=[];state.brief.clear();render();toast("Маршрут начат заново")});
byId("go-back").addEventListener("click",()=>{const prev=state.history.pop();if(prev){state.current=prev;render()}});
render();