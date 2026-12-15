/**
 * 502 Tech 34 — registro V1.0.
 * Instalar desde la cuenta de Google de la iniciativa. No incluir IDs ni secretos en GitHub.
 */
const GTL = {
  owner: '502tech34@gmail.com',
  site: 'https://502tech34.prat-cas.com/',
  sheets: {
    Profesionales: ['ID','Fecha alta','Nombre','Email','Cargo','Organización','Área','Vínculo Guatemala','Situación profesional','Trayectoria','Residencia','Estado'],
    Inscripciones: ['ID','ID profesional','ID encuentro','Modalidad','Aportación','Estado','Fecha solicitud','Referencia','Asistencia'],
    Encuentros: ['ID','Nombre','Fecha','Estado'],
    Solicitudes: ['Referencia','Fecha','Email','Huella','Estado proceso','Estado acuse','ID profesional','Datos JSON'],
    Instituciones: ['ID','Institución','Contacto','Email','Estado','Notas'],
    SolicitudesInstitucionales: ["Referencia","Fecha","Institución","Contacto","Cargo","Email","Formas","Mensaje","Consentimiento","Huella","Estado","ID institución","Acuse","Web","Principios","Próxima acción","Fecha próxima acción"],
    SolicitudesRecurrentes: ["Referencia","Fecha","Email","Encuentros","Modalidad","Consentimiento","Huella","Estado","Evidencia","ID profesional","Acuse"],
    SolicitudesColaboradores: ["Referencia","Fecha","Nombre","Email","País","Perfil","Misiones","Encuentro","Aportación","Consentimiento","Principios","Huella","Estado","Próxima acción","Fecha próxima acción","Acuse","ID profesional vinculado"],
    FichasColaboracion: ["ID","ID institución","Contacto","Cargo","Email","Formas","Encuentros","Sede","Publicación nombre y logo","Evidencia autorización","Aporta institución","Aporta iniciativa","Conformidad institución","Fecha institución","Conformidad iniciativa","Fecha iniciativa","Evidencia acuerdo","Estado","Próxima acción","Fecha próxima acción","Actualización","Evidencia principios"],
    Colaboradores: ['ID profesional','Tipo','Estado','Notas'],
    Comunicaciones: ['Fecha','Referencia','Tipo','Estado'],
    Auditoria: ['Fecha','Referencia','Acción']
  },
  events: {'2027-03':'18 de marzo de 2027','2027-06':'17 de junio de 2027','2027-12':'16 de diciembre de 2027'},
  modes: ['Presencial en Madrid','Online','Según el día'],
  areas: ['Inteligencia artificial','Ciberseguridad','Software y producto','Datos','Cloud e infraestructura','Fintech','Investigación tecnológica','Inversión tecnológica','Dirección y gobierno tecnológico','Transformación digital','Emprendimiento tecnológico','Otra área tecnológica'],
  origins: ['Por nacimiento','Por raíces familiares'],
  links: ['Trabajo en tecnología y resido en España','Emprendo o ejerzo como profesional independiente en tecnología desde España','Investigo o desarrollo proyectos tecnológicos desde España','Resido en España, tengo experiencia tecnológica y estoy en transición laboral','Resido en España y tengo otra trayectoria profesional en tecnología'],
  consent: 'Acepto el tratamiento de mis datos para valorar mi solicitud, contactarme y gestionar mi participación en los encuentros.'
};
function instalarRegistro() {
  exigirAdmin_();
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('SHEET_ID');
  let ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('502 Tech 34 Management');
  if (!id) { props.setProperty('SHEET_ID',ss.getId()); props.setProperty('SEND_ACK','false'); }
  ss.setSpreadsheetTimeZone('Europe/Madrid');
  Object.keys(GTL.sheets).forEach(name => {
    let sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (!sh.getLastRow()) {
      const headers = GTL.sheets[name];
      sh.getRange(1,1,1,headers.length).setValues([headers]).setBackground('#123A63').setFontColor('#ffffff').setFontWeight('bold');
      sh.setFrozenRows(1);
      sh.setColumnWidths(1,headers.length,155);
      if (!sh.getFilter()) sh.getRange(1,1,sh.getMaxRows(),headers.length).createFilter();
    }
  });
  const evt = ss.getSheetByName('Encuentros');
  if (evt.getLastRow()===1) {evt.getRange(2,1,3,1).setNumberFormat('@');evt.getRange(2,1,3,4).setValues([
    ['2027-03','502 Conecta.',new Date('2027-03-18T12:00:00+01:00'),'Abierto'],
    ['2027-06','502 Transforma.',new Date('2027-06-17T12:00:00+02:00'),'Planificado'],
    ['2027-12','502 Trasciende.',new Date('2027-12-16T12:00:00+01:00'),'Planificado']
  ]);evt.getRange(2,3,3,1).setNumberFormat('dd/mm/yyyy');}
  const empty = ss.getSheets().filter(sh=>!GTL.sheets[sh.getName()] && sh.getLastRow()===0);
  empty.forEach(sh=>ss.deleteSheet(sh));
  const status=(sheet,col,options)=>ss.getSheetByName(sheet).getRange(2,col,ss.getSheetByName(sheet).getMaxRows()-1,1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(options,true).setAllowInvalid(false).build());
  status('Profesionales',12,['Pendiente','Validado','No admitido','Baja']);
  status('Inscripciones',6,['Pendiente','Confirmada','Lista de espera','No admitida','Cancelada']);
  status('Inscripciones',9,['Pendiente','Asistió','No asistió']);
  console.log('Registro privado: '+ss.getUrl());
  return ss.getUrl();
}
function json_(obj) {return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}
function doGet(e) {
  if(e&&e.parameter&&e.parameter.admin==='1'){
    try{exigirAdmin_();return HtmlService.createHtmlOutputFromFile('Backoffice').setTitle('502 Tech 34 · Gestión privada');}
    catch(err){return json_({ok:false,code:'ACCESS_DENIED'});}
  }
  return json_({service:'502tech34-registro',version:'1.0',instituciones:PropertiesService.getScriptProperties().getProperty('INST_READY')==='true',ecosistema:PropertiesService.getScriptProperties().getProperty('ECO_READY')==='true'});
}
function valid_(p) {
  function field(k,max,req) {const v=String(p[k]||'').trim();if((req&&!v)||v.length>max)throw Error('INVALID');return v;}
  const d={ref:field('referencia',40,true),nombre:field('nombre',120,true),email:field('email',160,true).toLowerCase(),cargo:field('cargo',120,true),organizacion:field('organizacion',120,false),area:field('area',100,true),origen:field('origen',80,true),vinculo:field('vinculo',200,true),perfil:field('perfil',500,true),residencia:field('residencia',30,true),modalidad:field('modalidad',50,true),aporte:field('aporte',400,false),consent:field('consent',200,true),encuentros:field('encuentros',160,true).split(',').map(x=>x.trim())};
  if (p.website || p.tipo!=='inscripcion' || !/^GTL-27-[A-HJ-NP-Z2-9]{4,24}$/.test(d.ref) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || d.residencia!=='España' || !GTL.areas.includes(d.area) || !GTL.origins.includes(d.origen) || !GTL.links.includes(d.vinculo) || !GTL.modes.includes(d.modalidad) || d.consent!==GTL.consent) throw Error('INVALID');
  const ids=d.encuentros.map(v=>Object.keys(GTL.events).find(k=>GTL.events[k]===v));
  if(!ids.length||ids.some(x=>!x))throw Error('INVALID');
  d.encuentros=[...new Set(ids)].sort();
  return d;
}
function cell_(v){return typeof v==='string' && /^[\s]*[=+\-@]/.test(v) ? "'"+v : v;}
function append_(sh,row){
  const n=sh.getLastRow()+1;
  if(sh.getName()==='Inscripciones')sh.getRange(n,3).setNumberFormat('@');
  if(sh.getName()==='Encuentros')sh.getRange(n,1).setNumberFormat('@');
  sh.getRange(n,1,1,row.length).setValues([row.map(cell_)]);return n;
}
function rows_(sh){
  if(sh.getLastRow()<2)return [];
  const rows=sh.getRange(2,1,sh.getLastRow()-1,sh.getLastColumn()).getValues();
  const col=sh.getName()==='Inscripciones'?2:sh.getName()==='Encuentros'?0:-1;
  if(col>=0)rows.forEach(r=>{const id=eventoId_(r[col]);if(id)r[col]=id;});
  return rows;
}
function hash_(value){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,value).map(x=>('0'+((x+256)%256).toString(16)).slice(-2)).join('');}
function doPost(e) {
  if(e&&e.parameter&&e.parameter.tipo==='retorno')return registrarRetorno_(e);
  if(e&&e.parameter&&e.parameter.tipo==='colaborador')return registrarColaborador_(e);
  if(e&&e.parameter&&e.parameter.tipo==='institucion')return registrarInstitucion_(e);
  let d;
  try {if(!e || !e.postData || e.postData.length>12000)throw Error('INVALID');d=valid_(e.parameter||{});}catch(err){return json_({ok:false,code:'INVALID'});}
  const props=PropertiesService.getScriptProperties(), lock=LockService.getScriptLock();
  if(!lock.tryLock(12000))return json_({ok:false,code:'BUSY'});
  try {
    const ss=SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
    const req=ss.getSheetByName('Solicitudes'), prof=ss.getSheetByName('Profesionales'), ins=ss.getSheetByName('Inscripciones'), comm=ss.getSheetByName('Comunicaciones'), audit=ss.getSheetByName('Auditoria');
    const now=new Date(), payload=JSON.stringify(d), h=hash_(payload), all=rows_(req);
    let at=all.findIndex(r=>r[0]===d.ref), n=at+2, row=all[at];
    if(row && row[3]!==h)return json_({ok:false,code:'REFERENCE_CONFLICT'});
    if(row && row[4]==='Procesada')return json_({ok:true,referencia:d.ref});
    if(!row){
      const recent=all.filter(r=>r[1] instanceof Date && now-r[1]<3600000);
      if(recent.length>=40 || recent.filter(r=>r[2]===d.email).length>=3)return json_({ok:false,code:'RATE_LIMIT'});
      n=append_(req,[d.ref,now,d.email,h,'Recibida','Pendiente','',payload]);
    }
    const people=rows_(prof);
    let person=people.find(r=>String(r[3]).toLowerCase()===d.email);
    const pid=person?person[0]:'PRO-'+Utilities.getUuid();
    if(!person) append_(prof,[pid,now,d.nombre,d.email,d.cargo,d.organizacion,d.area,d.origen,d.vinculo,d.perfil,d.residencia,'Pendiente']);
    const registrations=rows_(ins);
    d.encuentros.forEach(ev=>{
      if(!registrations.some(r=>r[1]===pid && r[2]===ev))append_(ins,['INS-'+Utilities.getUuid(),pid,ev,d.modalidad,d.aporte,'Pendiente',now,d.ref,'Pendiente']);
    });
    req.getRange(n,7).setValue(pid);
    append_(audit,[now,d.ref,'Solicitud registrada']);
    req.getRange(n,5).setValue('Procesada');
    SpreadsheetApp.flush();
    if(props.getProperty('SEND_ACK')==='true'){
      let state='No enviado: cuota o error', logRow=0;
      try{
        if(MailApp.getRemainingDailyQuota()>0){
          const message=correoParticipante_('acuse',d.email,d.nombre,d.ref,d.encuentros,d.modalidad);
          logRow=append_(comm,[now,d.ref,'Acuse de recibo','En curso']);req.getRange(n,6).setValue('En curso');SpreadsheetApp.flush();
          try{MailApp.sendEmail(message);state='Enviado';}
          catch(err){state='Resultado incierto';}
        }
      }catch(err){if(logRow)state='Resultado incierto';}
      if(logRow)comm.getRange(logRow,4).setValue(state);else append_(comm,[now,d.ref,'Acuse de recibo',state]);
      req.getRange(n,6).setValue(state);
    }else req.getRange(n,6).setValue('Desactivado');
    // Aviso independiente del acuse. La dirección se configura en privado.
    // El aviso nunca contiene datos personales del participante.
    try { avisarAdmin_(props,ss,comm,d.ref); }
    catch(err){ console.error('No se pudo registrar el aviso administrativo'); }
    return json_({ok:true,referencia:d.ref});
  }catch(err){console.error('Error de registro V1 (sin datos personales)');return json_({ok:false,code:'SERVER_ERROR'});}
  finally{lock.releaseLock();}
}
function activarAcuses(){exigirAdmin_();PropertiesService.getScriptProperties().setProperty('SEND_ACK','true');}
function desactivarAcuses(){exigirAdmin_();PropertiesService.getScriptProperties().setProperty('SEND_ACK','false');}

function avisarAdmin_(props,ss,comm,ref,clase){
  const to=String(props.getProperty('ADMIN_EMAIL')||'').trim();
  if(!to)return;
  let state='No enviado: cuota o error';
  try {
    if(!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(to))state='Configuración no válida';
    else if(MailApp.getRemainingDailyQuota()>0){
      MailApp.sendEmail({to:to,subject:'502 Tech 34 · Nueva solicitud · '+ref,body:'Se ha registrado una nueva solicitud '+(clase==='institucional'?'de colaboración institucional':clase==='colaborador'?'de colaboración individual':'de participación')+'.\n\nReferencia: '+ref+'\nRevisa el registro privado en Google Sheets: '+ss.getUrl()+'\n\nEste aviso no confirma la participación.',name:'502 Tech 34',replyTo:GTL.owner});
      state='Enviado';
    }
  }catch(err){}
  append_(comm,[new Date(),ref,'Aviso administrador',state]);
}
function probarAvisoAdministrador(){
  exigirAdmin_();
  const props=PropertiesService.getScriptProperties(),ss=SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
  if(!props.getProperty('ADMIN_EMAIL'))throw Error('Configura ADMIN_EMAIL en propiedades del script');
  avisarAdmin_(props,ss,ss.getSheetByName('Comunicaciones'),'PRUEBA-ADMIN');
}


/* V1.4 · Identidad visual y fechas fiables en correos. */
const GTL_FICHAS={
 '2027-03':{dia:'2027-03-18',titulo:'Que se note el 502.',linea:'502 Conecta.',utc:'20270318T180000Z/20270318T193000Z'},
 '2027-06':{dia:'2027-06-17',titulo:'Hagamos que suceda.',linea:'502 Transforma.',utc:'20270617T170000Z/20270617T183000Z'},
 '2027-12':{dia:'2027-12-16',titulo:'Esto apenas empieza.',linea:'502 Trasciende.',utc:'20271216T180000Z/20271216T193000Z'}
};
function eventoId_(value){
 let v=value instanceof Date?Utilities.formatDate(value,'Europe/Madrid','yyyy-MM-dd'):String(value==null?'':value).trim();
 if(Object.prototype.hasOwnProperty.call(GTL_FICHAS,v))return v;
 const eu=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
 if(eu)v=eu[3]+'-'+eu[2].padStart(2,'0')+'-'+eu[1].padStart(2,'0');
 const iso=v.match(/^(\d{4}-\d{2})-(\d{2})(?:T.*)?$/);
 if(iso&&GTL_FICHAS[iso[1]]&&(iso[2]==='01'||v.slice(0,10)===GTL_FICHAS[iso[1]].dia))return iso[1];
 return '';
}
function htmlCorreo_(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function nombreCorreo_(nombre){
 let n=String(nombre||'').trim().split(/\s+/)[0]||'';
 if(n&&(n===n.toLowerCase()||n===n.toUpperCase()))n=n.charAt(0).toUpperCase()+n.slice(1).toLowerCase();
 return n;
}
// PNG de la faja corporativa, rasterizado desde assets/img/faja.svg (620 × 22).
// Se adjunta inline por CID para no depender de imágenes externas ni SVG en Gmail.
const GTL_FAJA_PNG='iVBORw0KGgoAAAANSUhEUgAAAmwAAAAWBAMAAACPnd2YAAAAJFBMVEXEFhwRERH///9rP6gvnlf1xRjoM24fp9D1fBLiQBz1piPIGGxZm4kcAAAaxUlEQVR4AQG6GkXlAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABEiIRETMzMzREREREREQzMzMxERIiIWZmZmZmZ3d3d3d3dyIiIRImZmZmZoiIgRERiIiIiFVVVZmZmZmZmZmZmZmZqqoRERGqqru7uyIiIRIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIiIiIiMzMzNERERERERDMzMxIiIREWZmZmZmZ3d3d3d3d3EREiIiZmZmZmiIiBERERiIiFVVVVmZmZmZmZmZmZmZmqqqoRGqqru7u7ERESIiAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARESIREzMzNERFVUREREMzMzIiESIiZmZmZmZnd3d3d3d3ESIhERZmZmZmiIiIgRERGIiIVVVVWZmZmZmZkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABERIRETMzMzREREREREQzMzMxERIiImZmZmZmZ3d3d3d3dyIiIREWZmZmZoiIgREREYiIiFVVVZmZmZmZmZmZmZmZmqqqERGqqru7u7IiIREQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIiIhIiMzMzNERFVERERDMzMzESIRERZmZmZmZnd3d3d3d3IREiIiZmZmZmiIiIERERiIiFVVVVmZmZmZmZmZmZmZmqqqqqEaqqu7u7IRESIiAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARESIiEzMzNERFVVVEREMzMzIiIiIiZmZmZmZnd3d3d3d3cREhERFmZmZmiIiIiIgRGIiIVVVVWZmZmZmZmQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEREhETMzMzRERVREREQzMzMyIREiImZmZmZmZ3d3d3d3dxIiIREWZmZmZoiIiBERERiIiFVVVVmZmZmZmZmZmZmZmqqqqhGqqru7u7IiIRERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIiIhESMzMzNERFVVRERDMzMzERERERZmZmZmZnd3d3d3d3IiESIiZmZmZmiIiIiIERiIiIVVVVmZmZmZmZmZmZmZmqqqqqqqqqu7u7IiESIiAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARESIiIzMzM0REVVVUREMzMzMiIhEiZmZmZmZnd3d3d3d3cRESERFmZmZmaIiIiIiIGIiIVVVVWZmZmZmZmZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEREiIRMzMzRERVVURERDMzMyIiEiImZmZmZmZ3d3d3d3d3ESIREWZmZmZoiIiIiBERiIiFVVVVmZmZmZmZmZmZmZmqqqqqqqqru7u7ESIRERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIiIhERMzMzNERFVVVERDMzMzEREiERZmZmZmZnd3d3d3d3IiIiIiZmZmZmiIiIiIiBiIiIVVVVmZmZmZmZmZmZmZmaqqqqqqqqu7u7siIhIiAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAiERIiIzMzM0RERVVUREMzMzMiIhERJmZmZmZmd3d3d3d3cRESIhFmZmZmaIiIiIiIiIiIVVVVWZmZmZmZmZkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEREiIiMzMzRERVVVVERDMzMyIiISImZmZmZmZ3d3d3d3d3ERERERZmZmZoiIiIiIgRiIiFVVVVmZmZmZmZmZmZmZmqqqqqqqqru7u7EREhERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASIhERMzMzNEREVVVERDMzMzERESIhZmZmZmZnd3d3d3d3IiIhEiZmZmZmiIiIiIiIiIiIVVVVWZmZmZmZmZmZmZmaqqEaqqqqu7u7siIhESIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAiIhIiIzMzM0REREVUREMzMzMiIhERFmZmZmZmd3d3d3d3cRERIiJmZmZmaIiIEYiIiIiIhVVVWZmZmZmZmZmQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIRESIiMzMzNERFVVVERDMzMzIiIREmZmZmZmZnd3d3d3d3EREiERZmZmZmiIiIiIiIiIiFVVVVmZmZmZmZmZmZmZmqqhGqqqqqu7u7ERESIRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAREhEREzMzNERERFVUREMzMzERESIiZmZmZmZnd3d3d3d3ciIhERZmZmZmiIiIGIiIiIiIVVVVWZmZmZmZmZmZmZmaqqERGqqqu7u7siIhEREAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAiIiEiIzMzM0REREREREMzMzMRIhERFmZmZmZmd3d3d3d3chERIiJmZmZmaIiIERGIiIiIhVVVWZmZmZmZmZmZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIiESIiMzMzNERERVVERDMzMzIiIRERZmZmZmZnd3d3d3d3EREiIhZmZmZmiIiBiIiIiIiIVVVVmZmZmZmZmZmZmZmqqhERqqqqu7u7ERESIiAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARESIREzMzNERERERUREMzMzIhESIiZmZmZmZnd3d3d3d3ciIhERFmZmZmiIiIERiIiIiIVVVVWZmZmZmZmZmZmZmaqqEREaqqu7u7sSIiEREAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIiEREjMzM0REREREREMzMzMRESERFmZmZmZmd3d3d3d3ciIRIiJmZmZmaIiIgRERGIiIhVVVVZmZmZmZmZmZkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIiIhIiMzMzNEREREVERDMzMzEiIRERZmZmZmZnd3d3d3d3ERESIiZmZmZmiIiBEYiIiIiIVVVVmZmZmZmZmZmZmZmaqqEREaqqu7u7sRESIiAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARERIiEzMzM0REREREREMzMzMiISIiZmZmZmZmd3d3d3d3cRIhERFmZmZmaIiIERERiIiIVVVVWZmZmZmZmZmZmZmaqqERERqqq7u7sREiEREAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIiERETMzM0REVEREREQzMzMRERIhFmZmZmZmd3d3d3d3dyIiIiJmZmZmaIiIgREREYiIhVVVVZmZmZmZmZmZmQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAiIhESMzMzNERERERERDMzMzERIhERZmZmZmZnd3d3d3d3IhESIiZmZmZmiIiBEREYiIiIVVVVWZmZmZmZmZmZmZmaqqEREaqqu7u7siESIiIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARERIiIzMzM0REREREREMzMzMiIhEiJmZmZmZmd3d3d3d3cRESERFmZmZmaIiIERERGIiIhVVVWZmZmZmZmZmZmZmaqqqhERqqq7u7sREREREAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABIiERETMzMzREVVVEREQzMzMRERIiJmZmZmZmd3d3d3d3dyIiERImZmZmZoiIiIEREYiIhVVVVZmZmZmZmZmZmZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAiIhEREzMzNERFREREREMzMzERESERZmZmZmZnd3d3d3d3ciISIiZmZmZmiIiIERERGIiIVVVVWZmZmZmZmZmZmZmaqqqhEaqqu7u7siIiIiIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAiERIiIzMzM0REVVREREMzMzMiIhERJmZmZmZmd3d3d3d3cRERIhFmZmZmaIiIiBERGIiIhVVVWZmZmZmZmZmZmZmZqqqqqhqqq7u7uxERIhEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABERIRETMzMzRERVVVREQzMzMxERIiImZmZmZmZ3d3d3d3dyIiEREWZmZmZoiIiIiBEYiIhVVVVZmZmZmZmZmZmZkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASIhEREzMzNERFVUREREMzMzERESIhZmZmZmZnd3d3d3d3ciIhEiJmZmZmiIiIgRERGIiIVVVVWZmZmZmZmZmZmZmaqqqqoaqqu7u7siIhEiIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIhIiIzMzM0REVVVUREMzMzMiIiERFmZmZmZmd3d3d3d3cRERIiJmZmZmaIiIiIgREYiIhVVVVZmZmZmZmZmZmZmZqqqqqqqqq7u7uxERIiIQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABEREhETMzMzRERVVVREQzMzMyIRIiImZmZmZmZ3d3d3d3dyIiIREWZmZmZoiIiIiIgYiIiFVVVZmZmZmZmZmZmZmQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAREhEREzMzM0REVVVEREMzMzMRESIiZmZmZmZmd3d3d3d3ciIhERJmZmZmaIiIiIERGIiIVVVVWZmZmZmZmZmZmZmaqqqqqqqqq7u7siIiERIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIiEiIjMzM0REVVVVREQzMzMRIiERFmZmZmZmd3d3d3d3dxERIiJmZmZmaIiIiIiIEYiIhVVVVZmZmZmZmZmZmZmZqqqqqqqqq7u7uxERIiIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABEREiITMzMzRERFVVREQzMzMyIiIiImZmZmZmZ3d3d3d3dxESIREWZmZmZoiIgYiIiIiIiFVVVZmZmZmZmZmZmZmZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAREREREzMzM0REVVVUREMzMzMhESIiJmZmZmZmd3d3d3d3ciIhERFmZmZmaIiIiIiBGIiIhVVVWZmZmZmZmZmZmZmaqqqqqqqqq7u7siIiEREAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIiERIjMzM0RERVVVREQzMzMRESERFmZmZmZmd3d3d3d3dyIRIiImZmZmaIiIiIiIiIiIhVVVVZmZmZmZmZmZmZmZqqoRqqqqq7u7uyIRIiIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEREiIjMzMzRERERVREQzMzMyIiISImZmZmZmZ3d3d3d3dxEREREWZmZmZoiIgRGIiIiIiFVVVVmZmZmZmZmZmZmZkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARERIhEzMzM0REVVVUREMzMzMiISIiJmZmZmZmd3d3d3d3cRIiERFmZmZmaIiIiIiIiIiIhVVVWZmZmZmZmZmZmZmZqqoaqqqqq7u7sRIiEREAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIiIRETMzMzREREVVREQzMzMxERIRFmZmZmZmZ3d3d3d3dyIiIiImZmZmZoiIgRiIiIiIhVVVVZmZmZmZmZmZmZmZqqoRERqqqru7uyIiEiIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIREiIiMzMzRERERERERDMzMyIiIREmZmZmZmZ3d3d3d3d3EREiEWZmZmZoiIiBERiIiIiFVVVVmZmZmZmZmZmZmZmgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABERIiIzMzM0REREVUREMzMzMiIhIiJmZmZmZmd3d3d3d3cRESERFmZmZmaIiIEYiIiIiIhVVVWZmZmZmZmZmZmZmZqqoREaqqq7u7uxESEREQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABIiIRETMzMzREREREREQzMzMxERIiEWZmZmZmZ3d3d3d3dyIiESImZmZmZoiIgREYiIiIiFVVVZmZmZmZmZmZmZmZqqoRERGqqru7uyIiIRIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIiEiIiMzMzRERERERERDMzMyIiIREWZmZmZmZ3d3d3d3d3EREiIhZmZmZoiIiBEREYiIiFVVVVmZmZmZmZmZmZmZmqAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABERIiIjMzM0RERERFREQzMzMiIiESJmZmZmZmd3d3d3d3cRERIRFmZmZmaIiIgRGIiIiIhVVVVZmZmZmZmZmZmZmZqqoRERqqq7u7uxERIhEQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABESIRETMzMzREREREREQzMzMxERIiImZmZmZmZ3d3d3d3dyIiIREmZmZmZoiIgRERGIiIiFVVVZmZmZmZmZmZmZmZmqqhERGqqru7u7IiIREQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIiIiIiMzMzNERFRERERDMzMzEiIREWZmZmZmZnd3d3d3d3EREiIiZmZmZmiIiIERERiIiFVVVVmZmZmZmZmZmZmZmqoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIRIiIjMzM0REREREREQzMzMiIiERFmZmZmZmd3d3d3d3dxERIiEWZmZmaIiIgRERiIiIhVVVVZmZmZmZmZmZmZmZqqoRERqqq7u7uxERIiIQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAERERETMzMzRERUREREQzMzMyERIiImZmZmZmZ3d3d3d3dyIiIREWZmZmZoiIiBERERiIiFVVVVmZmZmZmZmZmZmZmqqqoRGqqru7u7IiIRERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIiIhEiMzMzNERFVURERDMzMzERIRERZmZmZmZnd3d3d3d3IhEiIiZmZmZmiIiIiBERiIiIVVVVmZmZmZmZmZmZmZmqqgAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIiIiIjMzMzREREREREQzMzMyIiERFmZmZmZmd3d3d3d3dxERIiImZmZmZoiIgREREYiIhVVVVZmZmZmZmZmZmZmZqqqqERqqq7u7uxEREiIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEREiERMzMzRERVVERERDMzMyIhEiImZmZmZmZ3d3d3d3d3EiIREWZmZmZoiIiIgRERiIiFVVVVmZmZmZmZmZmZmZmqqqqqGqqru7u7ESIRERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIiIhERMzMzNERFVVVERDMzMzEREhERZmZmZmZnd3d3d3d3IiISIiZmZmZmiIiIiIgRiIiIVVVVmZmZmZmZmZmZmZmaqqAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIiISIjMzMzRERVREREQzMzMxEiEREWZmZmZmZ3d3d3d3dyERIiImZmZmZoiIiIEREYiIhVVVVZmZmZmZmZmZmZmZqqqqqhGqqru7uyIREiIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEREiIiMzMzRERVVVVERDMzMyIiIiImZmZmZmZ3d3d3d3d3ERIRERZmZmZoiIiIiIERiIiFVVVVmZmZmZmZmZmZmZmqqqqqqqqru7u7ERERERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAiIhERMzMzNERFVVVERDMzMzERESIhZmZmZmZnd3d3d3d3IiIhIiZmZmZmiIiIiIiIGIiIVVVVWZmZmZmZmZmZmZmaqqEAAAAAAAAAAAAAAAAAAAAAAAAAAAACIiIRETMzMzRERVVVREQzMzMxEREREWZmZmZmZ3d3d3d3dyIhEiImZmZmZoiIiIiBEYiIiFVVVZmZmZmZmZmZmZmZqqqqqqqqqru7uyIiEiIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEREiIiMzMzNERFVVVERDMzMzIiIREmZmZmZmZnd3d3d3d3EREhERZmZmZmiIiIiIiBiIiFVVVVmZmZmZmZmZmZmZmqqhqqqqqqu7u7ERESERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARIhEREzMzNERERVVUREMzMzERESIiZmZmZmZnd3d3d3d3ciIhESZmZmZmiIiIiIiIiIiIVVVVWZmZmZmZmZmZmZmaqqEQAAAAAAAAAAAAAAAAAAAAAAAAAAACIiIRETMzMzRERVVVREQzMzMxERIiEWZmZmZmZ3d3d3d3dyIiIiImZmZmZoiIiIiIgYiIiFVVVZmZmZmZmZmZmZmZmqqqqqqqqru7u7IiISIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIhESIiMzMzNEREVVVERDMzMzIiIRERZmZmZmZnd3d3d3d3EREiIhZmZmZmiIiIiIiIiIiFVVVVmZmZmZmZmZmZmZmqqhEaqqqqu7u7ERESIhAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARESEREzMzNEREREVUREMzMzIRESIiZmZmZmZnd3d3d3d3ciIhERFmZmZmiIiIERiIiIiIVVVVWZmZmZmZmZmZmZmaqqERAAAAAAAAAAAAAAAAAAAAAAAAAAAAEiIRERMzMzRERFVVVERDMzMxEREiImZmZmZmZ3d3d3d3dyIiIREmZmZmZoiIiIiIiIiIiFVVVVmZmZmZmZmZmZmZmqqhGqqqqru7u7IiIREiAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIiIiIiMzMzNERERFVERDMzMzIiIRERZmZmZmZnd3d3d3d3ERESIiZmZmZmiIiBEYiIiIiIVVVVmZmZmZmZmZmZmZmaqqERGqqqu7u7ERESIiAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARESIhEzMzM0REREREREMzMzMiISIiZmZmZmZmd3d3d3d3cSIhERFmZmZmaIiIEREYiIiIVVVVWZmZmZmZmZmZmZmaqqEREBIhH4hJvrwAAAAABJRU5ErkJggg==';
function correoParticipante_(tipo,to,nombre,ref,encuentros,modalidad){
 const confirmado=tipo==='confirmacion', rechazo=tipo==='rechazo', retorno=tipo==='retorno';
 if(!confirmado&&!rechazo&&!retorno&&tipo!=='acuse')throw Error('Tipo de correo inválido');
 const ids=Array.from(new Set((encuentros||[]).map(eventoId_)));
 if(ids.some(id=>!id)||(confirmado&&ids.length!==1)||(rechazo&&ids.length>1))throw Error('Encuentro no identificado. Revisa el ID en Inscripciones antes de enviar.');
 const mode=String(modalidad||'');
 if((confirmado||mode)&&!GTL.modes.includes(mode)&&!rechazo)throw Error('Modalidad no válida. Revísala antes de enviar.');
 const nom=nombreCorreo_(nombre),saludo=nom?'¡Qué onda, '+nom+'!':'¡Qué onda!';
 const title=rechazo?'Gracias por querer ser parte.':confirmado?'¡Ya tenemos una cita!':'¡Qué chilero encontrarnos!';
 const intro=retorno?'Ya tenemos tu solicitud para los próximos encuentros. ¡Qué gusto contar con tu interés!':rechazo?(ids.length?'Gracias por compartir tu trayectoria con nosotros. En 502 Tech 34 cuidamos que cada encuentro responda al propósito que nos une: conectar a profesionales de origen guatemalteco con trayectoria tecnológica en España y favorecer el intercambio de experiencias. Tras revisar tu solicitud, en esta ocasión no podemos confirmar tu participación en el encuentro del '+GTL.events[ids[0]]+'.':'Gracias por compartir tu trayectoria con nosotros. En 502 Tech 34 cuidamos que la comunidad se mantenga fiel a su propósito: conectar a profesionales de origen guatemalteco con trayectoria tecnológica que residen en España y favorecer el intercambio de experiencias. Tras revisar tu solicitud, en esta ocasión no podemos confirmar tu incorporación como participante.') : confirmado?'Tu participación está confirmada. ¡Reservá la fecha!':'Gracias por contarnos un poquito de vos. Ya tenemos tu solicitud. Nos alegra que quieras ser parte de esta iniciativa.';
 const modeText=!mode||mode==='Según el día'?'Por concretar contigo':mode;
 const next=retorno?'Comprobaremos tu solicitud y te escribiremos para confirmar los encuentros.':rechazo?'Esta decisión responde al alcance de la iniciativa y no es una valoración de tu trayectoria profesional. Si querés aclarar algún dato de tu solicitud, podés escribirnos respondiendo a este correo.':confirmado?'Te enviaremos los detalles de la sede o del acceso online antes del encuentro. ¡Qué gusto que nos vayamos a encontrar!':'Para que cada encuentro sea realmente valioso para quienes participan, cuidamos mucho la coherencia de los perfiles con el propósito de 502 Tech 34. Por eso revisamos personalmente cada solicitud, buscando el encaje con la iniciativa y las posibilidades de enriquecernos mutuamente. Una vez realizada esta revisión, te escribiremos para comunicarte el resultado.';
 const esc=htmlCorreo_;
 const calendarios={"2027-03":{"g":"https://calendar.google.com/calendar/render?action=TEMPLATE&text=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&dates=20270318T180000Z/20270318T193000Z&details=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online","o":"https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&startdt=2027-03-18T18%3A00%3A00Z&enddt=2027-03-18T19%3A30%3A00Z&body=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online","i":"assets/cal/encuentro-2027-03.ics"},"2027-06":{"g":"https://calendar.google.com/calendar/render?action=TEMPLATE&text=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&dates=20270617T170000Z/20270617T183000Z&details=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online","o":"https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&startdt=2027-06-17T17%3A00%3A00Z&enddt=2027-06-17T18%3A30%3A00Z&body=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online","i":"assets/cal/encuentro-2027-06.ics"},"2027-12":{"g":"https://calendar.google.com/calendar/render?action=TEMPLATE&text=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&dates=20271216T180000Z/20271216T193000Z&details=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online","o":"https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&startdt=2027-12-16T18%3A00%3A00Z&enddt=2027-12-16T19%3A30%3A00Z&body=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online","i":"assets/cal/encuentro-2027-12.ics"}};
 const blocks=(rechazo?[]:ids).map(id=>{
  const e=GTL_FICHAS[id],url=GTL.site+'encuentro-'+id+'.html';
  const cal=calendarios[id],ics=GTL.site+cal.i;
  const actions=confirmado?'<p style="margin:18px 0 10px"><a href="'+esc(cal.g)+'" style="display:inline-block;background:#164a8a;color:#fff;text-decoration:none;padding:11px 17px;border-radius:5px;font-weight:bold">Añadir a Google Calendar</a></p><p style="margin:10px 0;font-size:14px"><a style="color:#164a8a" href="'+esc(cal.o)+'">Outlook</a> &nbsp;·&nbsp; <a style="color:#164a8a" href="'+esc(ics)+'">Apple Calendar / .ics</a></p><p style="margin:10px 0 0"><a style="color:#164a8a;font-weight:bold" href="'+esc(url)+'">Ver encuentro y detalles</a></p>':'<p style="margin:18px 0 4px"><a href="'+esc(url)+'" style="display:inline-block;background:#164a8a;color:#fff;text-decoration:none;padding:11px 17px;border-radius:5px;font-weight:bold">Ver encuentro</a></p>';
  return '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #d5e0eb;background:#f2f6fb;border-radius:10px;margin:16px 0"><tr><td style="padding:20px"><div style="font-size:12px;letter-spacing:1px;color:#245d96;font-weight:bold">'+esc(e.linea.toUpperCase())+'</div><h2 style="font-size:23px;line-height:1.25;color:#0a2240;margin:8px 0 12px">'+esc(e.titulo)+'</h2><p style="font-size:15px;margin:6px 0"><strong>'+esc(GTL.events[id])+'</strong> · 19:00 h (hora peninsular española)</p><p style="font-size:15px;margin:6px 0">Modalidad: '+esc(modeText)+'</p>'+actions+'</td></tr></table>';
 }).join('');
 const textEvents=(rechazo?[]:ids).map(id=>GTL_FICHAS[id].titulo+'\n'+GTL.events[id]+' · 19:00 h (hora peninsular española)\nModalidad: '+modeText+'\n'+GTL.site+'encuentro-'+id+'.html'+(confirmado?'\nGoogle Calendar: '+calendarios[id].g+'\nOutlook: '+calendarios[id].o+'\nApple Calendar / .ics: '+GTL.site+calendarios[id].i:'')).join('\n\n');
 const kitUrls=(!rechazo?ids:[]).map(id=>({title:GTL_FICHAS[id].titulo,url:GTL.site+'encuentro-'+id+'.html#q-chilero-kit'}));
 const kitCopy=confirmado?'¿Conocés a alguien que debería estar aquí? Compartí la iniciativa con el Q Chilero kit.':'¿Conocés a algún profesional de origen guatemalteco que ya reside en España y tiene trayectoria tecnológica? Acá tenés imágenes y mensajes para darle a conocer la iniciativa. Compartirla es también una forma de construir comunidad.';
 const kitText=kitUrls.length?'\n\nQ Chilero kit · Conexiones que suman\n'+kitCopy+'\n'+kitUrls.map(k=>k.title+' — '+k.url).join('\n'):'';
 const kitHtml=kitUrls.length?'<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fff8e9;border:1px solid #e8d8ae;border-radius:8px;margin:20px 0"><tr><td style="padding:18px"><div style="font-size:12px;letter-spacing:1px;font-weight:bold;color:#8a491a">CONEXIONES QUE SUMAN</div><h2 style="margin:5px 0 10px;color:#0a2240;font-size:23px">Q Chilero kit</h2><p style="margin:0 0 12px">'+esc(kitCopy)+'</p>'+kitUrls.map(k=>'<p style="margin:8px 0"><a style="color:#164a8a;font-weight:bold" href="'+esc(k.url)+'">Abrir Q Chilero kit · '+esc(k.title)+'</a></p>').join('')+'</td></tr></table>':'';
 const invitaUrl=GTL.site+'invita.html';
 const invitaCopy='Hay más de una forma de contribuir a 502 Tech 34. Si conocés a algún profesional de origen guatemalteco que reside en España y tiene trayectoria tecnológica, nos encantaría que le compartieras la iniciativa para que pueda conocernos y, si le interesa, presentar su propia solicitud. Tu ayuda también puede hacer que este proyecto crezca.';
 const invitaText=rechazo?'\n\nSigamos conectando talento\n'+invitaCopy+'\n'+invitaUrl:'';
 const invitaHtml=rechazo?'<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fff8e9;border:1px solid #e8d8ae;border-radius:8px;margin:20px 0"><tr><td style="padding:18px"><h2 style="margin:0 0 10px;color:#0a2240;font-size:23px">Sigamos conectando talento.</h2><p style="margin:0 0 14px">'+esc(invitaCopy)+'</p><p style="margin:0"><a style="color:#164a8a;font-weight:bold" href="'+esc(invitaUrl)+'">Ayudanos a descubrir talento 502</a></p></td></tr></table>':'';
 const subject=rechazo?'502 Tech 34 · Sobre tu solicitud de participación':confirmado?'502 Tech 34 · Plaza confirmada · '+GTL.events[ids[0]]:'¡Qué chilero encontrarnos! · 502 Tech 34';
 const body=saludo+'\n\n'+intro+'\n\n'+textEvents+'\n\n'+next+kitText+invitaText+'\n\nReferencia: '+ref+'\n\n¡Un abrazo!\n502 Tech 34\nGuatemala Tech Leaders España\n'+GTL.site;
 const html='<div lang="es" style="background:#edf2f7;padding:24px 8px;font-family:Arial,Helvetica,sans-serif;color:#233b50;font-size:16px;line-height:1.55"><table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #d5e0eb;border-radius:12px"><tr><td style="background:#0a2240;padding:24px 26px;color:white;border-radius:12px 12px 0 0"><div style="font-size:27px;font-weight:bold;letter-spacing:-.7px">502 <span style="color:#9cc3f0">Tech 34</span></div><div style="font-size:13px;color:#d4e5f7">Guatemala Tech Leaders España</div><div style="font-size:12px;color:#9cc3f0;margin-top:8px">Talento TI made in Guatemala en España</div></td></tr><tr><td bgcolor="#c4161c" style="padding:0;font-size:0;line-height:0"><img src="cid:faja502" alt="" role="presentation" width="620" height="22" style="display:block;width:100%;max-width:620px;height:22px;border:0"></td></tr><tr><td style="padding:25px 26px"><div style="font-size:12px;font-weight:bold;letter-spacing:1.3px;color:#245d96">'+(rechazo?'RESPUESTA A TU SOLICITUD':confirmado?'PARTICIPACIÓN CONFIRMADA':'SOLICITUD RECIBIDA')+'</div><h1 style="font-size:29px;line-height:1.18;color:#0a2240;margin:10px 0 22px">'+esc(title)+'</h1><p style="margin:0 0 12px"><strong>'+esc(saludo)+'</strong></p><p style="margin:0 0 18px">'+esc(intro)+'</p>'+blocks+'<p>'+esc(next)+'</p>'+kitHtml+invitaHtml+'<p>¡Un abrazo!<br><strong>502 Tech 34</strong></p><p style="border-top:1px solid #dce5ed;padding-top:16px;color:#607487;font-size:13px">Referencia: <strong>'+esc(ref)+'</strong></p></td></tr><tr><td style="background:#f2f6fb;padding:18px 26px;font-size:12px;color:#53687d;border-radius:0 0 12px 12px">Guatemala Tech Leaders España · <a href="'+esc(GTL.site)+'" style="color:#164a8a">Nuestra web</a><br>Consultas: <a href="mailto:'+esc(GTL.owner)+'" style="color:#164a8a">'+esc(GTL.owner)+'</a></td></tr></table></div>';
 return {to:String(to),subject,body,htmlBody:html,inlineImages:{faja502:Utilities.newBlob(Utilities.base64Decode(GTL_FAJA_PNG),'image/png','faja502.png')},name:'502 Tech 34',replyTo:GTL.owner};
}
function probarCorreoConfirmacion(){
 exigirAdmin_();
 if(MailApp.getRemainingDailyQuota()<1)throw Error('Cuota agotada');
 const message=correoParticipante_('confirmacion',GTL.owner,'madelaine','PRUEBA-V1.4.1',['2027-03'],'Según el día');
 message.subject='[PRUEBA] '+message.subject;
 MailApp.sendEmail(message);
}

function probarCorreosComunidad(){
 exigirAdmin_();
 if(MailApp.getRemainingDailyQuota()<3)throw Error('Cuota insuficiente para las tres pruebas');
 ['acuse','confirmacion','rechazo'].forEach(tipo=>{
  const m=correoParticipante_(tipo,GTL.owner,'Madelaine','PRUEBA-COMUNIDAD',['2027-03'],'Según el día');
  m.subject='[PRUEBA '+tipo+'] '+m.subject;MailApp.sendEmail(m);
 });
}

/* Registro institucional y fichas: tablas separadas del registro profesional. */
const GTL_INST_CONSENT='Acepto que estos datos se usen solo para hablar de la colaboración.';
const GTL_FORMAS=['Conectar','Colaborar','Acoger un encuentro','Otra propuesta'];
const GTL_PRINCIPIOS='V1.0: Sin captación comercial, académica o de personal para fines propios; confidencialidad y privacidad; independencia, sin agenda política ni exclusividad institucional.';
const GTL_COL_CONSENT='Acepto el tratamiento de mis datos para valorar y coordinar mi colaboración.';
const GTL_MISIONES=['Difusión e identificación de talento','Diseño y comunicación','Apoyo técnico online','Acogida y logística en Madrid','Desarrollo web y herramientas digitales'];
function prepararInstituciones(){
 exigirAdmin_();const props=PropertiesService.getScriptProperties(),ss=SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
  ['SolicitudesInstitucionales','FichasColaboracion','SolicitudesColaboradores','SolicitudesRecurrentes'].forEach(name=>{
   const sh=ss.getSheetByName(name)||ss.insertSheet(name),h=GTL.sheets[name];
   if(!sh.getLastRow()){sh.getRange(1,1,1,h.length).setValues([h]).setBackground('#123A63').setFontColor('#ffffff').setFontWeight('bold');sh.setFrozenRows(1);sh.setColumnWidths(1,h.length,165);}
   else {
    const actual=sh.getRange(1,1,1,h.length).getValues()[0],last=actual.reduce((n,x,i)=>x?i+1:n,0);
    if(JSON.stringify(actual.slice(0,last))!==JSON.stringify(h.slice(0,last)))throw Error('Cabecera inesperada en '+name);
    if(last<h.length){if(sh.getLastColumn()>last)throw Error('Columnas existentes sin cabecera en '+name);sh.getRange(1,last+1,1,h.length-last).setValues([h.slice(last)]).setBackground('#123A63').setFontColor('#ffffff').setFontWeight('bold');}
   }
  });
  props.setProperty('INST_READY','true');props.setProperty('ECO_READY','true');return ss.getUrl();
 }finally{lock.releaseLock();}
}
function validarInstitucion_(p){
 function f(k,max,req){const v=String(p[k]||'').trim();if((req&&!v)||v.length>max)throw Error('INVALID');return v;}
 const d={ref:f('referencia',40,true),organizacion:f('organizacion',160,true),nombre:f('nombre',120,true),cargo:f('cargo',120,true),email:f('email',160,true).toLowerCase(),formas:[...new Set(f('formas',100,true).split(',').map(x=>x.trim()))].sort(),mensaje:f('mensaje',1500,true),consent:f('consent',200,true),web:f('web',300,false),principios:f('principios',300,true)};
 if(p.website||p.tipo!=='institucion'||!/^INST-[A-HJ-NP-Z2-9]{4,24}$/.test(d.ref)||!(/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/).test(d.email)||!d.formas.length||d.formas.some(x=>!GTL_FORMAS.includes(x))||d.consent!==GTL_INST_CONSENT||d.principios!==GTL_PRINCIPIOS||(d.web&&!/^https?:\/\/[^\s]+$/i.test(d.web)))throw Error('INVALID');
 return d;
}
function registrarInstitucion_(e){
 const props=PropertiesService.getScriptProperties();if(props.getProperty('ECO_READY')!=='true')return json_({ok:false,code:'NOT_READY'});
 let d;try{if(!e.postData||e.postData.length>12000)throw Error('INVALID');d=validarInstitucion_(e.parameter||{});}catch(err){return json_({ok:false,code:'INVALID'});}
 const lock=LockService.getScriptLock();if(!lock.tryLock(12000))return json_({ok:false,code:'BUSY'});
 try{
  const ss=SpreadsheetApp.openById(props.getProperty('SHEET_ID')),sh=ss.getSheetByName('SolicitudesInstitucionales'),comm=ss.getSheetByName('Comunicaciones'),audit=ss.getSheetByName('Auditoria'),now=new Date(),h=hash_(JSON.stringify(d)),all=rows_(sh);
  const old=all.find(r=>r[0]===d.ref);if(old)return old[9]===h?json_({ok:true,referencia:d.ref}):json_({ok:false,code:'REFERENCE_CONFLICT'});
  const recent=all.filter(r=>r[1] instanceof Date&&now-r[1]<3600000);
  if(recent.length>=25||recent.filter(r=>r[5]===d.email).length>=3)return json_({ok:false,code:'RATE_LIMIT'});
  const n=append_(sh,[d.ref,now,d.organizacion,d.nombre,d.cargo,d.email,d.formas.join(', '),d.mensaje,d.consent,h,'Recibida','','Desactivado',d.web,d.principios,'Concertar primera reunión','']);
  SpreadsheetApp.flush();append_(audit,[now,d.ref,'Solicitud institucional recibida']);
  if(props.getProperty('SEND_ACK')==='true'){
   let state='No enviado: cuota o error',log=0;
   try{if(MailApp.getRemainingDailyQuota()>0){
    const m=correoInstitucion_(d);log=append_(comm,[now,d.ref,'Acuse institucional','En curso']);sh.getRange(n,13).setValue('En curso');SpreadsheetApp.flush();
    try{MailApp.sendEmail(m);state='Enviado';}catch(err){state='Resultado incierto';}
   }}catch(err){if(log)state='Resultado incierto';}
   if(log)comm.getRange(log,4).setValue(state);else append_(comm,[now,d.ref,'Acuse institucional',state]);sh.getRange(n,13).setValue(state);
  }
  try{avisarAdmin_(props,ss,comm,d.ref,'institucional');}catch(err){}
  return json_({ok:true,referencia:d.ref});
 }catch(err){return json_({ok:false,code:'SERVER_ERROR'});}finally{lock.releaseLock();}
}
function correoInstitucion_(d){
 const esc=htmlCorreo_,nom=nombreCorreo_(d.nombre),saludo=nom?'¡Hola, '+nom+'!':'¡Hola!',url=GTL.site+'kit.html',intro='Gracias por el interés de '+d.organizacion+' en 502 Tech 34. Hemos recibido vuestra propuesta.',next='El siguiente paso es conocernos. Os escribiremos para concertar una primera conversación. Mientras tanto, podéis explorar los recursos de difusión.';
 const body=saludo+'\n\n'+intro+'\n'+next+'\n\nQ Chilero kit: '+url+'\n\nReferencia: '+d.ref+'\n502 Tech 34';
 const html='<div lang="es" style="background:#edf2f7;padding:24px 8px;font:16px/1.5 Arial,sans-serif;color:#233b50"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:auto;background:white;border:1px solid #d5e0eb"><tr><td style="background:#0a2240;padding:24px;color:white"><strong style="font-size:27px">502 <span style="color:#9cc3f0">Tech 34</span></strong><br>Guatemala Tech Leaders España</td></tr><tr><td style="padding:0;line-height:0;background:#c4161c"><img src="cid:faja502" alt="" width="620" height="22" style="display:block;width:100%;height:22px;border:0"></td></tr><tr><td style="padding:26px"><div style="font-size:12px;color:#245d96;font-weight:bold">PROPUESTA RECIBIDA</div><h1 style="font-size:28px;color:#0a2240">¡Construyamos juntos!</h1><p><strong>'+esc(saludo)+'</strong></p><p>'+esc(intro)+'</p><p>'+esc(next)+'</p><p><a href="'+esc(url)+'" style="display:inline-block;background:#164a8a;color:white;padding:11px 17px;text-decoration:none;border-radius:5px;font-weight:bold">Explorar Q Chilero kit</a></p><p>Un saludo,<br><strong>502 Tech 34</strong></p><p style="font-size:13px;color:#607487">Referencia: '+esc(d.ref)+'</p></td></tr></table></div>';
 return {to:d.email,subject:'502 Tech 34 · Gracias por vuestra propuesta',body,htmlBody:html,inlineImages:{faja502:Utilities.newBlob(Utilities.base64Decode(GTL_FAJA_PNG),'image/png','faja502.png')},name:'502 Tech 34',replyTo:GTL.owner};
}

function validarColaborador_(p){
 function f(k,max,req){const v=String(p[k]||'').trim();if((req&&!v)||v.length>max)throw Error('INVALID');return v;}
 const d={ref:f('referencia',40,true),nombre:f('nombre',120,true),email:f('email',160,true).toLowerCase(),pais:f('pais',80,true),perfil:f('perfil',500,false),misiones:[...new Set(f('misiones',300,true).split(',').map(x=>x.trim()))].sort(),encuentro:f('encuentro',20,true),aporte:f('aporte',800,true),consent:f('consent',200,true),principios:f('principios',300,true)};
 if(p.website||p.tipo!=='colaborador'||!/^COL-[A-HJ-NP-Z2-9]{4,24}$/.test(d.ref)||!(/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/).test(d.email)||!d.misiones.length||d.misiones.some(x=>!GTL_MISIONES.includes(x))||!(d.encuentro==='General'||Object.prototype.hasOwnProperty.call(GTL.events,d.encuentro))||d.consent!==GTL_COL_CONSENT||d.principios!==GTL_PRINCIPIOS)throw Error('INVALID');
 return d;
}
function registrarColaborador_(e){
 const props=PropertiesService.getScriptProperties();if(props.getProperty('ECO_READY')!=='true')return json_({ok:false,code:'NOT_READY'});
 let d;try{if(!e.postData||e.postData.length>12000)throw Error('INVALID');d=validarColaborador_(e.parameter||{});}catch(err){return json_({ok:false,code:'INVALID'});}
 const lock=LockService.getScriptLock();if(!lock.tryLock(12000))return json_({ok:false,code:'BUSY'});
 try{
  const ss=SpreadsheetApp.openById(props.getProperty('SHEET_ID')),sh=ss.getSheetByName('SolicitudesColaboradores'),comm=ss.getSheetByName('Comunicaciones'),audit=ss.getSheetByName('Auditoria'),now=new Date(),h=hash_(JSON.stringify(d)),all=rows_(sh);
  const old=all.find(r=>r[0]===d.ref);if(old)return old[11]===h?json_({ok:true,referencia:d.ref}):json_({ok:false,code:'REFERENCE_CONFLICT'});
  const recent=all.filter(r=>r[1] instanceof Date&&now-r[1]<3600000);
  if(recent.length>=25||recent.filter(r=>r[3]===d.email).length>=3)return json_({ok:false,code:'RATE_LIMIT'});
  const n=sh.getLastRow()+1;sh.getRange(n,8).setNumberFormat('@');
  append_(sh,[d.ref,now,d.nombre,d.email,d.pais,d.perfil,d.misiones.join(', '),d.encuentro,d.aporte,d.consent,d.principios,h,'Recibida','Concertar primera conversación','','Desactivado','']);
  SpreadsheetApp.flush();append_(audit,[now,d.ref,'Solicitud de colaboración individual recibida']);
  if(props.getProperty('SEND_ACK')==='true'){
   let state='No enviado: cuota o error',log=0;
   try{if(MailApp.getRemainingDailyQuota()>0){
    const m=correoColaborador_(d);log=append_(comm,[now,d.ref,'Acuse colaborador','En curso']);sh.getRange(n,16).setValue('En curso');SpreadsheetApp.flush();
    try{MailApp.sendEmail(m);state='Enviado';}catch(err){state='Resultado incierto';}
   }}catch(err){if(log)state='Resultado incierto';}
   if(log)comm.getRange(log,4).setValue(state);else append_(comm,[now,d.ref,'Acuse colaborador',state]);sh.getRange(n,16).setValue(state);
  }
  try{avisarAdmin_(props,ss,comm,d.ref,'colaborador');}catch(err){}
  return json_({ok:true,referencia:d.ref});
 }catch(err){return json_({ok:false,code:'SERVER_ERROR'});}finally{lock.releaseLock();}
}
function correoColaborador_(d){
 const esc=htmlCorreo_,nom=nombreCorreo_(d.nombre),saludo=nom?'¡Qué onda, '+nom+'!':'¡Qué onda!',url=GTL.site+(d.encuentro==='General'?'kit.html':'encuentro-'+d.encuentro+'.html#q-chilero-kit');
 const intro='¡Gracias por querer sumar a 502 Tech 34!',next='Ya tenemos tu propuesta. Te escribiremos para conocernos y concretar cómo colaborar. Mientras tanto, explorá el Q Chilero kit.';
 const body=saludo+'\n\n'+intro+'\n'+next+'\n\nQ Chilero kit: '+url+'\n\nReferencia: '+d.ref+'\n502 Tech 34';
 const html='<div lang="es" style="background:#edf2f7;padding:24px 8px;font:16px/1.5 Arial,sans-serif;color:#233b50"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:auto;background:white;border:1px solid #d5e0eb"><tr><td style="background:#0a2240;padding:24px;color:white"><strong style="font-size:27px">502 <span style="color:#9cc3f0">Tech 34</span></strong><br>Guatemala Tech Leaders España</td></tr><tr><td style="padding:0;line-height:0;background:#c4161c"><img src="cid:faja502" alt="" width="620" height="22" style="display:block;width:100%;height:22px;border:0"></td></tr><tr><td style="padding:26px"><div style="font-size:12px;color:#245d96;font-weight:bold">PROPUESTA RECIBIDA</div><h1 style="font-size:28px;color:#0a2240">¡Hagamos que suceda!</h1><p><strong>'+esc(saludo)+'</strong></p><p>'+esc(intro)+'</p><p>'+esc(next)+'</p><p><a href="'+esc(url)+'" style="display:inline-block;background:#164a8a;color:white;padding:11px 17px;text-decoration:none;border-radius:5px;font-weight:bold">Explorar Q Chilero kit</a></p><p>¡Un abrazo!<br><strong>502 Tech 34</strong></p><p style="font-size:13px;color:#607487">Referencia: '+esc(d.ref)+'</p></td></tr></table></div>';
 return {to:d.email,subject:'502 Tech 34 · ¡Gracias por querer sumar!',body,htmlBody:html,inlineImages:{faja502:Utilities.newBlob(Utilities.base64Decode(GTL_FAJA_PNG),'image/png','faja502.png')},name:'502 Tech 34',replyTo:GTL.owner};
}

function validarRetorno_(p){
 const ref=String(p.referencia||'').trim(),email=String(p.email||'').trim().toLowerCase(),modalidad=String(p.modalidad||''),consent=String(p.consent||'');
 const fechas=String(p.encuentros||'').split(',').map(x=>x.trim()),encuentros=[...new Set(fechas.map(v=>Object.keys(GTL.events).find(k=>GTL.events[k]===v)))].sort();
 if(p.website||p.tipo!=='retorno'||!/^RET-[A-HJ-NP-Z2-9]{4,24}$/.test(ref)||email.length>160||!(/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/).test(email)||!GTL.modes.includes(modalidad)||!encuentros.length||encuentros.some(x=>!x)||consent!==GTL.consent)throw Error('INVALID');
 return {ref,email,encuentros,modalidad,consent};
}
function registrarRetorno_(e){
 const props=PropertiesService.getScriptProperties();if(props.getProperty('ECO_READY')!=='true')return json_({ok:false,code:'NOT_READY'});
 let d;try{if(!e.postData||e.postData.length>12000)throw Error('INVALID');d=validarRetorno_(e.parameter||{});}catch(err){return json_({ok:false,code:'INVALID'});}
 const lock=LockService.getScriptLock();if(!lock.tryLock(12000))return json_({ok:false,code:'BUSY'});
 try{
  const ss=SpreadsheetApp.openById(props.getProperty('SHEET_ID')),sh=ss.getSheetByName('SolicitudesRecurrentes'),comm=ss.getSheetByName('Comunicaciones'),audit=ss.getSheetByName('Auditoria'),now=new Date(),h=hash_(JSON.stringify(d)),all=rows_(sh);
  const old=all.find(r=>r[0]===d.ref);if(old)return old[6]===h?json_({ok:true,referencia:d.ref}):json_({ok:false,code:'REFERENCE_CONFLICT'});
  const recent=all.filter(r=>r[1] instanceof Date&&now-r[1]<3600000);
  if(recent.length>=25||recent.filter(r=>r[2]===d.email).length>=3)return json_({ok:false,code:'RATE_LIMIT'});
  const n=sh.getLastRow()+1;sh.getRange(n,4).setNumberFormat('@');
  append_(sh,[d.ref,now,d.email,d.encuentros.join(', '),d.modalidad,d.consent,h,'Recibida','','','No enviado']);
  SpreadsheetApp.flush();append_(audit,[now,d.ref,'Solicitud recurrente recibida']);
  // No se consulta ni modifica la identidad pública, ni se concede plaza. El gestor verifica la solicitud.
  if(props.getProperty('SEND_ACK')==='true'){
   let state='No enviado: cuota o error',log=0;
   try{if(MailApp.getRemainingDailyQuota()>0){
    const m=correoParticipante_('retorno',d.email,'',d.ref,d.encuentros,d.modalidad);log=append_(comm,[now,d.ref,'Acuse de recibo','En curso']);sh.getRange(n,11).setValue('En curso');SpreadsheetApp.flush();
    try{MailApp.sendEmail(m);state='Enviado';}catch(err){state='Resultado incierto';}
   }}catch(err){if(log)state='Resultado incierto';}
   if(log)comm.getRange(log,4).setValue(state);else append_(comm,[now,d.ref,'Acuse de recibo',state]);sh.getRange(n,11).setValue(state);
  }else sh.getRange(n,11).setValue('Desactivado');
  try{avisarAdmin_(props,ss,comm,d.ref);}catch(err){}
  return json_({ok:true,referencia:d.ref});
 }catch(err){return json_({ok:false,code:'SERVER_ERROR'});}finally{lock.releaseLock();}
}
