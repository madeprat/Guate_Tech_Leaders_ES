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
  const account = Session.getEffectiveUser().getEmail();
  if (account.toLowerCase() !== GTL.owner) throw Error('Ejecuta desde la cuenta del proyecto: '+GTL.owner);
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
  if (evt.getLastRow()===1) evt.getRange(2,1,3,4).setValues([
    ['2027-03','502 Conecta.',new Date('2027-03-18T12:00:00+01:00'),'Abierto'],
    ['2027-06','502 Transforma.',new Date('2027-06-17T12:00:00+02:00'),'Planificado'],
    ['2027-12','502 Trasciende.',new Date('2027-12-16T12:00:00+01:00'),'Planificado']
  ]).setNumberFormat('dd/mm/yyyy');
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
function doGet() {return json_({service:'502tech34-registro',version:'1.0'});}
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
function append_(sh,row){const n=sh.getLastRow()+1;sh.getRange(n,1,1,row.length).setValues([row.map(cell_)]);return n;}
function rows_(sh){return sh.getLastRow()<2?[]:sh.getRange(2,1,sh.getLastRow()-1,sh.getLastColumn()).getValues();}
function hash_(value){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,value).map(x=>('0'+((x+256)%256).toString(16)).slice(-2)).join('');}
function doPost(e) {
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
      let state='No enviado: cuota o error';
      try{
        if(MailApp.getRemainingDailyQuota()>0){
          MailApp.sendEmail({to:d.email,subject:'502 Tech 34 · Solicitud recibida · '+d.ref,body:'Hola, '+d.nombre.split(' ')[0]+':\n\nHemos recibido tu solicitud de participación. Tu referencia es '+d.ref+'. La participación se confirmará tras revisar tu perfil.\n\nGuatemala Tech Leaders España\n'+GTL.site,name:'502 Tech 34',replyTo:GTL.owner});
          state='Enviado';
        }
      }catch(err){}
      req.getRange(n,6).setValue(state);append_(comm,[now,d.ref,'Acuse de recibo',state]);
    }else req.getRange(n,6).setValue('Desactivado');
    // Aviso independiente del acuse. La dirección se configura en privado.
    // El aviso nunca contiene datos personales del participante.
    try { avisarAdmin_(props,ss,comm,d.ref); }
    catch(err){ console.error('No se pudo registrar el aviso administrativo'); }
    return json_({ok:true,referencia:d.ref});
  }catch(err){console.error('Error de registro V1 (sin datos personales)');return json_({ok:false,code:'SERVER_ERROR'});}
  finally{lock.releaseLock();}
}
function activarAcuses(){if(Session.getEffectiveUser().getEmail().toLowerCase()!==GTL.owner)throw Error('Cuenta incorrecta');PropertiesService.getScriptProperties().setProperty('SEND_ACK','true');}
function desactivarAcuses(){PropertiesService.getScriptProperties().setProperty('SEND_ACK','false');}

function avisarAdmin_(props,ss,comm,ref){
  const to=String(props.getProperty('ADMIN_EMAIL')||'').trim();
  if(!to)return;
  let state='No enviado: cuota o error';
  try {
    if(!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(to))state='Configuración no válida';
    else if(MailApp.getRemainingDailyQuota()>0){
      MailApp.sendEmail({to:to,subject:'502 Tech 34 · Nueva solicitud · '+ref,body:'Se ha registrado una nueva solicitud de participación.\n\nReferencia: '+ref+'\nRevisa el registro privado en Google Sheets: '+ss.getUrl()+'\n\nEste aviso no confirma la participación.',name:'502 Tech 34',replyTo:GTL.owner});
      state='Enviado';
    }
  }catch(err){}
  append_(comm,[new Date(),ref,'Aviso administrador',state]);
}
function probarAvisoAdministrador(){
  if(Session.getEffectiveUser().getEmail().toLowerCase()!==GTL.owner)throw Error('Cuenta incorrecta');
  const props=PropertiesService.getScriptProperties(),ss=SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
  if(!props.getProperty('ADMIN_EMAIL'))throw Error('Configura ADMIN_EMAIL en propiedades del script');
  avisarAdmin_(props,ss,ss.getSheetByName('Comunicaciones'),'PRUEBA-ADMIN');
}
