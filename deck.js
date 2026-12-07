/* A single scene defines the browser preview and the editable PowerPoint slide. */
const folioThemes = [
  {name:"暖金汇报", paper:"F3EBDA", ink:"382B22", muted:"705D48", accent:"AA552D", grid:"CBBDA9", tint:"E4D2AE"},
  {name:"暗夜黑金", paper:"232527", ink:"F4ECDF", muted:"C4B9A6", accent:"DEB16D", grid:"57534C", tint:"413B31"},
  {name:"咨询深蓝", paper:"EFF3F8", ink:"142E50", muted:"4E627C", accent:"315C96", grid:"C2CDD9", tint:"D4DFED"},
  {name:"极简墨绿", paper:"EAF0E9", ink:"193D31", muted:"4C6559", accent:"32705A", grid:"BBCBC0", tint:"D1E0CF"}
];
const folioPresets = [
  {title:"SaaS 年度经营复盘", sales:[42,56,76,82], leads:[120,165,152,210], funnel:[96,63,40,24], stages:["意向","演示","报价","成交"]},
  {title:"电商大促经营复盘", sales:[86,124,98,186], leads:[720,1050,860,1580], funnel:[1420,875,496,368], stages:["访问","加购","下单","支付"]},
  {title:"副业项目增长复盘", sales:[1.2,2.8,4.6,7.5], leads:[32,68,110,184], funnel:[128,76,35,19], stages:["咨询","试用","报价","付费"]}
];
const folioPages = ["封面","销售额","有效线索","转化漏斗"];
const quarters = ["Q1","Q2","Q3","Q4"];
const format = n => Number(n.toFixed(2)).toLocaleString("en-US",{maximumFractionDigits:2});
const measure = document.createElement("canvas").getContext("2d");
function fitSize(str, width, size, family, weight) {
  measure.font = weight + " " + size + 'px "' + family + '"';
  return Math.min(size, size * width / Math.max(1,measure.measureText(str).width));
}
function slideScene(data, page, t) {
  const items = [];
  function rect(x,y,w,h,color) { items.push({type:"rect",x,y,w,h,color}); }
  function label(value,x,y,w,size,color=t.ink,family="Microsoft YaHei",weight=400) {
    const str=String(value);
    items.push({type:"label",str,x,y,w,size:fitSize(str,w,size,family,weight),color,family,weight});
  }
  rect(0,0,960,540,t.paper);
  rect(44,36,6,17,t.accent);
  label(page ? data.title : "经营复盘",59,32,640,18,t.muted);
  label("Q1  —  Q4",780,31,140,18,t.muted,"Consolas");
  rect(44,68,872,1.5,t.grid);
  const total = a => a.reduce((sum,n)=>sum+n,0);
  if (page === 0) {
    label("季度经营报告",48,121,525,24,t.accent);
    label(data.title,44,169,850,65,t.ink,"Microsoft YaHei",700);
    label("销售额  /  有效线索  /  转化漏斗",48,276,720,24,t.muted);
    for (let n=0;n<4;n++) {
      const h=22+data.sales[n]/Math.max(1,...data.sales)*92;
      rect(48+n*40,455-h,29,h,n===3?t.accent:t.tint);
    }
  } else {
    const props = [
      {head:"销售额走势",eng:"REVENUE",metric:"全年销售额",unit:"万元",value:format(total(data.sales)),values:data.sales,labels:quarters,kind:"column"},
      {head:"有效线索趋势",eng:"PIPELINE",metric:"全年有效线索",unit:"条",value:format(total(data.leads)),values:data.leads,labels:quarters,kind:"line"},
      {head:"Q4 转化漏斗",eng:"CONVERSION",metric:"末阶段 / 首阶段",unit:data.funnel[0]?"%":"",value:data.funnel[0]?format(data.funnel[3]*100/data.funnel[0]):"—",values:data.funnel,labels:data.stages,kind:"horizontal"}
    ][page-1];
    label(props.eng,46,92,420,19,t.accent,"Consolas",700);
    label(props.head,44,121,850,51,t.ink,"Microsoft YaHei",700);
    rect(45,234,3,166,t.accent);
    label(props.metric,65,239,236,21,t.muted);
    label(props.value,62,268,237,78,t.ink,"Georgia");
    label(props.unit,66,372,215,24,t.muted);
    items.push({type:"chart",x:331,y:210,w:570,h:232,...props});
  }
  rect(44,480,872,1.5,t.grid);
  label("QUARTERLY  REVIEW",45,496,350,15,t.muted,"Consolas");
  label("0"+(page+1)+"  /  04",791,494,126,17,t.muted,"Consolas");
  return items;
}
function drawChart(ctx,chart,t,animation) {
  const {x,y,w,h,labels,values,kind}=chart;
  const max=Math.max(...values,1);
  const base=y+h-28, usable=h-62;
  const coords=[];
  ctx.textAlign="center"; ctx.textBaseline="middle";
  function write(text,cx,cy,color,size,maxWidth) {
    ctx.fillStyle="#"+color;
    ctx.font='600 '+size+'px "Microsoft YaHei",Arial';
    ctx.fillText(text,cx,cy,maxWidth);
  }
  if (kind==="horizontal") {
    for (let i=0;i<4;i++) {
      const cy=y+i*h/4+25;
      write(labels[i],x+34,cy,t.muted,20,63);
      ctx.fillStyle="#"+t.tint; ctx.fillRect(x+80,cy-11,w-190,22);
      ctx.fillStyle="#"+t.accent;ctx.fillRect(x+80,cy-11,(w-190)*values[i]/max*animation,22);
      write(format(values[i]),x+w-52,cy,t.ink,22,97);
    }
    return;
  }
  ctx.fillStyle="#"+t.grid;
  for (let k=0;k<=3;k++) ctx.fillRect(x,base-usable*k/3,w,1.3);
  for(let i=0;i<4;i++){
    const cx=x+w*(i+.5)/4, cy=base-usable*values[i]/max*animation;
    coords.push([cx,cy]);
    if(kind==="column") {ctx.fillStyle="#"+t.accent;ctx.fillRect(cx-w*.066,cy,w*.132,base-cy);}
    write(labels[i],cx,base+20,t.muted,21,100);
  }
  if(kind==="line"){
    ctx.strokeStyle="#"+t.accent; ctx.lineWidth=4;ctx.beginPath();
    coords.forEach(([cx,cy],i)=>i?ctx.lineTo(cx,cy):ctx.moveTo(cx,cy));ctx.stroke();
    for(const [cx,cy] of coords){ctx.fillStyle="#"+t.accent;ctx.beginPath();ctx.arc(cx,cy,6,0,Math.PI*2);ctx.fill();}
  }
  coords.forEach(([cx,cy],i)=>write(format(values[i]),cx,cy-17,t.ink,23,w/4-6));
}
function paintSlide(canvas,data,page,t,animation=1) {
  const ctx=canvas.getContext("2d");
  ctx.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
  for (const item of slideScene(data,page,t)) {
    ctx.save();ctx.fillStyle="#"+item.color;
    if(item.type==="rect") ctx.fillRect(item.x,item.y,item.w,item.h);
    if(item.type==="label"){
      ctx.font=item.weight+' '+item.size+'px "'+item.family+'"';
      ctx.textBaseline="middle";ctx.fillText(item.str,item.x,item.y+item.size*.63);
    }
    if(item.type==="chart") drawChart(ctx,item,t,animation);
    ctx.restore();
  }
}
function nativeChart(ppt,slide,item,t) {
  const horizontal=item.kind==="horizontal", line=item.kind==="line";
  const labels=horizontal?[...item.labels].reverse():item.labels;
  const values=horizontal?[...item.values].reverse():item.values;
  slide.addChart(line?ppt.ChartType.line:ppt.ChartType.bar,[{name:item.head,labels,values}],{
    x:item.x/72,y:item.y/72,w:item.w/72,h:item.h/72,
    barDir:horizontal?"bar":"col",barGrouping:"clustered",barGapWidthPct:90,
    chartColors:[t.accent],chartArea:{fill:{color:t.paper}},plotArea:{fill:{color:t.paper}},
    showTitle:false,showLegend:false,showValue:true,dataLabelPosition:line?"t":"outEnd",
    dataLabelColor:t.ink,dataLabelFormatCode:"General",dataLabelFontBold:true,dataLabelFontSize:16,
    catAxisLabelColor:t.muted,catAxisLabelFontFace:"Microsoft YaHei",catAxisLabelFontSize:14,
    catAxisLineShow:false,valAxisLineShow:false,valAxisLabelPos:"none",valAxisMinVal:0,
    catGridLine:{style:"none"},valGridLine:{color:t.grid,size:0.6},
    showCatName:false,lineDataSymbol:"circle",lineDataSymbolSize:7,lineSize:3,
    showCatAxisTitle:false,showValAxisTitle:false
  });
}
async function downloadDeck(data,t) {
  const ppt=new PptxGenJS();
  ppt.layout="LAYOUT_WIDE";ppt.author="Folio";ppt.title=data.title;
  ppt.theme={headFontFace:"Microsoft YaHei",bodyFontFace:"Microsoft YaHei",lang:"zh-CN"};
  for(let page=0;page<4;page++){
    const slide=ppt.addSlide();
    if(page) slide.addNotes("左侧汇总数字按导出时的数据计算。在 PowerPoint 中再次修改图表后，可点击汇总文本单独更新。");
    slide.background={color:t.paper};
    for(const item of slideScene(data,page,t)){
      const x=item.x/72,y=item.y/72,w=item.w/72;
      if(item.type==="rect") slide.addShape(ppt.ShapeType.rect,{x,y,w,h:item.h/72,line:{type:"none"},fill:{color:item.color}});
      if(item.type==="label") slide.addText(item.str,{x,y,w:w+.01,h:item.size*1.4/72,fontFace:item.family,fontSize:item.size,
        bold:item.weight>=600,color:item.color,margin:0,breakLine:false,wrap:false,valign:"mid",align:"left",charSpacing:0});
      if(item.type==="chart") nativeChart(ppt,slide,item,t);
    }
  }
  const filename=data.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g,"_").replace(/[. ]+$/g,"");
  // Keep the Office theme palette in sync with the explicit slide and chart colours.
  const archive=await JSZip.loadAsync(await ppt.write({outputType:"arraybuffer"}));
  const part="ppt/theme/theme1.xml";
  const theme=new DOMParser().parseFromString(await archive.file(part).async("string"),"application/xml");
  const drawing="http://schemas.openxmlformats.org/drawingml/2006/main";
  const palette=theme.getElementsByTagNameNS(drawing,"clrScheme")[0];
  palette.setAttribute("name",t.name);
  const colors={accent1:t.accent,accent2:t.ink,accent3:t.muted,accent4:t.tint,accent5:t.grid,accent6:t.paper};
  for(const [slot,color] of Object.entries(colors)){
    palette.getElementsByTagNameNS(drawing,slot)[0].firstElementChild.setAttribute("val",color);
  }
  archive.file(part,new XMLSerializer().serializeToString(theme));
  const blob=await archive.generateAsync({type:"blob",compression:"DEFLATE",mimeType:"application/vnd.openxmlformats-officedocument.presentationml.presentation"});
  saveBlob(blob,(filename||"季度复盘")+".pptx");
}
function saveBlob(blob,filename){
  const link=document.createElement("a");
  link.href=URL.createObjectURL(blob);link.download=filename;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
