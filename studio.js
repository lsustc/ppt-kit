const byId = id => document.getElementById(id);
const canvas = byId("slide");
const exportButton = byId("export");
let currentPage = 1;
let currentTheme = 0;
let frame;
let exporting = false;
let model;
let presetIndex=0;
const numberInputs = [];
const ranges=new Map();
function bindRange(range,input) {
  range.min="0"; range.step=input.step;
  range.setAttribute("aria-label","拖动调整 "+input.getAttribute("aria-label"));
  range.addEventListener("input",()=>{
    input.value=range.value;
    input.dispatchEvent(new Event("input",{bubbles:true}));
  });
}
function makeNumber(group,index,label,step){
  const input=document.createElement("input");
  input.id=group+"-"+index;
  input.type="number";input.required=true;input.min="0";input.max="9999999";
  input.step=String(step);input.inputMode=step===1?"numeric":"decimal";
  input.setAttribute("aria-label",label);
  numberInputs.push(input);
  const box=document.createElement("div");
  const range=document.createElement("input");
  range.type="range";
  bindRange(range,input);
  ranges.set(input,range);
  box.append(input,range);
  return box;
}
function span(value){const elem=document.createElement("span");elem.textContent=value;return elem;}
const grid=byId("quarterly");
grid.append(span(""),span("销售额 · 万元"),span("有效线索 · 条"));
quarters.forEach((q,i)=>grid.append(span(q),makeNumber("sales",i,q+" 销售额（万元）",.01),makeNumber("leads",i,q+" 有效线索",1)));
for(let i=0;i<4;i++){
  const lab=document.createElement("div");
  lab.append(span(""),makeNumber("funnel",i,"漏斗阶段 "+(i+1),1));
  byId("funnel").append(lab);
}
function pickButtons(container,items,select){
  const buttons=items.map((name,i)=>{
    const button=document.createElement("button");
    button.textContent=name;
    button.addEventListener("click",()=>select(i));
    container.append(button);
    return button;
  });
  return buttons;
}
const pages=pickButtons(byId("slides"),folioPages,i=>{currentPage=i;render(true);});
const presets=pickButtons(byId("presets"),["SaaS 复盘","电商大促","副业增长"],i=>{presetIndex=i;loadPreset();});
pages.forEach((btn,i)=>btn.prepend(span("0"+(i+1))));
const themes=pickButtons(byId("themes"),folioThemes.map(t=>t.name),i=>{currentTheme=i;render(true);});
themes.forEach((btn,i)=>{
  const swatch=document.createElement("i");swatch.className="swatch";
  swatch.style.background="linear-gradient(135deg,#"+folioThemes[i].paper+" 50%,#"+folioThemes[i].accent+" 50%)";
  btn.prepend(swatch);
});
function readModel(){
  const title=byId("title").value.trim();
  byId("title").setCustomValidity(title?"":"请填写报告标题");
  const invalid=[byId("title"),...numberInputs].filter(input=>!input.validity.valid);
  const preset=folioPresets[presetIndex];
  const data={title,stages:preset.stages};
  for(const key of ["sales","leads","funnel"]) data[key]=quarters.map((_,i)=>byId(key+"-"+i).valueAsNumber);
  let error="";
  if(invalid.length) {
    const input=invalid[0];
    error=input.id==="title"?"请填写报告标题。":input.getAttribute("aria-label")+"需为 0 至 9,999,999 的"+(input.step==="1"?"整数。":"数值，最多两位小数。");
  } else {
    const bad=data.funnel.findIndex((v,i)=>i>0&&v>data.funnel[i-1]);
    if(bad!==-1){invalid.push(byId("funnel-"+bad));error="漏斗后续阶段人数应小于或等于上一阶段。";}
  }
  for(const input of [byId("title"),...numberInputs]) input.setAttribute("aria-invalid",String(invalid.includes(input)));
  byId("validation").textContent=error;
  exportButton.disabled=Boolean(error)||exporting;
  byId("png").disabled=Boolean(error);
  if(error) {byId("status").textContent="请检查标出的输入，画布保留上一次有效数据。";return;}
  byId("status").textContent="";
  model=data;
  render(true);
}
function loadPreset(){
  const preset=folioPresets[presetIndex];
  presets.forEach((btn,i)=>btn.setAttribute("aria-pressed",String(i===presetIndex)));
  byId("title").value=preset.title;
  for(const key of ["sales","leads","funnel"]) preset[key].forEach((v,i)=>{byId(key+"-"+i).value=v;});
  [...byId("funnel").children].forEach((lab,i)=>{
    lab.firstChild.textContent=preset.stages[i];
    byId("funnel-"+i).setAttribute("aria-label","Q4 "+preset.stages[i]+"人数");
    ranges.get(byId("funnel-"+i)).setAttribute("aria-label","拖动调整 Q4 "+preset.stages[i]+"人数");
  });
  readModel();
}
const quick=byId("quick-value");
const quickRange=byId("quick-range");
bindRange(quickRange,quick);
function quickTarget(){return [null,byId("sales-2"),byId("leads-2"),byId("funnel-3")][currentPage];}
quick.addEventListener("input",()=>{
  const input=quickTarget();
  if(input){input.value=quick.value;readModel();quick.setAttribute("aria-invalid",input.getAttribute("aria-invalid"));}
});
function render(animate=false){
  if(!model) return;
  const input=quickTarget();
  quick.parentElement.hidden=!input;
  for(const [field,range] of ranges){
    const group=field.id.split("-")[0];
    const baseline=Math.max(1,...folioPresets[presetIndex][group]);
    const max=Math.min(Number(field.max),Math.max(Math.ceil(baseline*1.6),...model[group]));
    range.max=max;range.value=field.value;
  }
  if(input){
    byId("quick-label").textContent=currentPage===3?"试改"+model.stages[3]:"试改 Q3";
    quick.setAttribute("aria-label","试改 "+input.getAttribute("aria-label"));
    for(const prop of ["step","min","max","inputMode"])quick[prop]=input[prop];
    quickRange.step=input.step;quickRange.max=ranges.get(input).max;quickRange.value=input.value;
    quickRange.setAttribute("aria-label","拖动试改 "+input.getAttribute("aria-label"));
    if(quick.value!==input.value)quick.value=input.value;
    quick.setAttribute("aria-invalid",input.getAttribute("aria-invalid"));
  }
  cancelAnimationFrame(frame);
  const backing=Math.max(960,Math.round(canvas.clientWidth*Math.min(2,window.devicePixelRatio||1)));
  if(canvas.width!==backing){canvas.width=backing;canvas.height=Math.round(backing*9/16);}
  pages.forEach((btn,i)=>btn.setAttribute("aria-pressed",String(i===currentPage)));
  themes.forEach((btn,i)=>btn.setAttribute("aria-pressed",String(i===currentTheme)));
  const scene=slideScene(model,currentPage,folioThemes[currentTheme]);
  const chart=scene.find(item=>item.type==="chart");
  canvas.setAttribute("aria-label",model.title+" · "+folioPages[currentPage]+(chart?" · "+chart.labels.map((s,i)=>s+" "+format(chart.values[i])).join("，"):""));
  byId("page-counter").textContent="0"+(currentPage+1)+" / 04";
  const start=performance.now();
  const duration=animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches?200:0;
  function paint(now){
    const p=duration?Math.min(1,Math.max(0,(now-start)/duration)):1;
    paintSlide(canvas,model,currentPage,folioThemes[currentTheme],.88+.12*(1-Math.pow(1-p,3)));
    if(p<1) frame=requestAnimationFrame(paint);
  }
  paint(start);
}
for(const input of [byId("title"),...numberInputs])input.addEventListener("input",readModel);
window.addEventListener("resize",()=>render());
byId("modes").addEventListener("click",event=>{
  const button=event.target.closest("button");
  if(!button) return;
  const fixed=button.dataset.fixed==="true";
  for(const b of byId("modes").children)b.setAttribute("aria-pressed",String(b===button));
  byId("cache-value").textContent=fixed?"76":"64";
  byId("cache-bar").style.width=fixed?"100%":"84.21%";
  byId("modes").closest(".lab").classList.toggle("fixed",fixed);
});
byId("png").addEventListener("click",()=>{
  const image=document.createElement("canvas");
  image.width=1920;image.height=1080;
  paintSlide(image,model,currentPage,folioThemes[currentTheme]);
  const fileName=model.title+"-"+folioPages[currentPage]+".png";
  image.toBlob(blob=>{
    if(!blob){byId("status").textContent="图片生成失败，请重试。";return;}
    saveBlob(blob,fileName);
    byId("status").textContent="已生成当前页高清 PNG（1920 × 1080）。";
  },"image/png");
});
exportButton.addEventListener("click",async()=>{
  if(exporting||!model)return;
  exporting=true;exportButton.disabled=true;byId("status").textContent="正在生成四页 PowerPoint…";
  try{
    await downloadDeck(model,folioThemes[currentTheme]);
    byId("status").textContent="文件已生成。在 PowerPoint 中可右键图表编辑数据；左侧汇总数字是可编辑文本。";
  }catch(error){
    byId("status").textContent="生成失败，请重试。也可以从页底下载原始模板包。";
    console.error(error);
  }finally{exporting=false;exportButton.disabled=Boolean(byId("validation").textContent);}
});
loadPreset();
