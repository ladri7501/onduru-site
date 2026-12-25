/* ONDURU · 백서 전시 · 손으로 되짚기 · 기존 18개 기능과 24개 연결을 공유한다.
 * 한 건의 기록(one-record.js)이 있으면 같은 공간에서 그 한 건을 따라간다. 없으면 전시만 돈다. */
(() => {
'use strict';
const book=window.OnduruRecord||null,sources=window.OnduruSources||null,talk=book?.talk;
const features=[null,["처음 말",["요청 원문","해석 대조","정정 이력"],"처음 말과 붙임의 위치를 보존한다. 해석에 따라 할 일이 달라지면 그 차이를 묻는다."],
["결정권",["권리자","허용 범위","결정 기록"],"권리자와 요청자를 구분해 허용한 행위·판·대상·기한을 맞춘다. 범위를 넓히려면 사람이 정한다."],
["업무 분담",["원래 사건","갈래 편성","실제 수락"],"같은 목적·판의 결과와 진행 중인 일을 먼저 찾는다. 갈래마다 수락·인계·종료의 자리를 남긴다."],
["첫 결과",["입력판","수행 대목","첫 결과"],"맡은 입력판과 실제 사용한 판을 맞춘다. 검토 대목·수정 위치·실행 효과 중 약속한 첫 결과를 확인한다."],
["출구 점검",["목적지","권한 대조","발신 근거"],"실제 목적지와 허용 범위를 대조한다. 차이가 있으면 보류하고 유출 시 추가 사용을 멈춰 수신처별 회수 근거를 찾는다."],
["직접 수령",["요청 번호","받은 판","맡은 범위"],"업무·자료판·지정 수신처를 묶어 대조한다. 수신자가 해당 번호·판·맡은 범위를 밝힌 회신만 직접 수령으로 센다."],
["반영·인수",["요구 조건","바뀐 위치","인수 판단"],"약속한 항목별로 바뀐 위치와 남은 조건을 대조한다. 수령·수행·반영·사람의 인수 결정을 따로 확인한다."],
["인계 복구",["마지막 근거","중복 점검","다음 조회"],"원래 인계 키로 기존 효과를 먼저 찾는다. 중복 방지나 조회 가능성을 모르면 재전송을 보류하고 사람에게 알린다."],
["정지·재개",["정지 명령","대상별 수신","실제 차단"],"자료 대기·위임 종료·보호 정지를 구분한다. 명령, 대상별 수신, 실제 차단을 각각 확인한다."],
["역추적",["결과의 판","맡긴 범위","처음 문장"],"결과의 판과 위치를 고정한다. 각 부모 사건을 거슬러 올라가고 다시 시간순으로 읽어 증거가 끊긴 곳을 표시한다."],
["이의·정정",["이의 접수","다시 판단","정정 반영"],"같은 사건에 이의를 남긴다. 권한자의 결정 뒤에도 원래 판단을 보존하고 바뀐 내용과 수신처별 반영을 잇는다."],
["공정 연결",["요구 번호","산출물","추적대장"],"범위 합의부터 인수·운영까지 같은 요구 번호를 유지한다. 산출물에서 설계·요구·출처를 역으로 조회한다."],
["시험·감리",["기대값","관찰 결과","독립 확인"],"기대값과 관찰값을 대조한다. 독립 검토자와 인수권자를 분리하고 원기록에 없는 항목은 보류한다."],
["기준판",["이전 판","효력 확인","영향 위치"],"어느 판이 언제부터 적용되는지 확인한다. 바뀐 조항에서 문서·그림·언어·시험으로 갔다가 역으로 대조한다."],
["원장 보존",["원래 결정","확보 시각","정정 사건"],"보낸 말과 확인한 사실을 분리하고 사건별 기록을 덧붙인다. 등록 상태와 해당 업무에 부여한 권한을 구분한다."],
["환경 이식",["같은 입력","판정 대조","대체 경로"],"공급자가 달라져도 같은 판과 권한으로 판정을 비교한다. 지원하지 않는 동작과 대체 경로를 기록한다."],
["비용 측정",["측정 구간","단위 대조","남은 부담"],"반복 수행과 중계, 지연에 드는 비용과 시간을 측정한다. 실제 지출과 추정값, 미측정을 구분한다."],
["연구·관찰",["관찰 범위","합성 조건","검증 한계"],"연구 질문과 근거의 출처·기간·분모를 읽는다. 관찰·합성 시험·연구 가설을 구분하고 실증의 한계를 밝힌다."]].map(a=>a&&({name:a[0],bits:a[1],action:a[2]}));
const edges=[["L435",1,2,"업무 흐름","요청·붙임과 권리자의 위임 범위를 맞춘다.","허락이 불명확한 행동만 기다린다."],
["L436",2,3,"업무 흐름","허용된 입력·판으로 갈래와 맡을 쪽을 정한다.","권한을 넘는 분담은 보류한다."],
["L437",3,4,"업무 흐름","단독·분담·재사용의 근거를 기록하고 결과를 모은다.","선행 결과가 필요한 취합만 보류한다."],
["L438",4,5,"업무 흐름","검사한 결과판과 제출할 판을 맞춘다.","다르면 제출판을 다시 검사한다."],
["L439",5,6,"업무 흐름","출구의 판과 실제 목적지별 발신 기록을 넘긴다.","발송 허가만 있으면 전송을 확정하지 않는다."],
["L440",6,4,"업무 흐름","접수한 다음 자리에서 해당 입력판에 관한 첫 결과를 찾는다.","수령만으로 첫 결과를 인정하지 않는다."],
["L441",6,8,"업무 흐름","직접 회신이 없으면 복구를 미리 맡은 쪽이 기존 건을 조회한다.","미회신을 실패로 바꾸거나 새 사건으로 복제하지 않는다."],
["L442",8,6,"업무 흐름","같은 키의 늦은 회신은 한 번만 센다.","새 행동을 시작할 권한이 생기지 않는다."],
["L443",4,7,"업무 흐름","수정 전후의 위치를 수신처별 효과와 대조한다.","첫 결과와 최종 인수 조건을 구별한다."],
["L444",6,7,"기록 대조","수령과 반영을 서로 다른 기록으로 조회한다.","어느 한쪽이 비어도 다른 쪽을 지우지 않는다."],
["L445",7,10,"기록 대조","문제 된 결과의 판과 위치를 고정한다.","그 앞의 근거가 비면 원인은 미확인이다."],
["L446",10,1,"기록 대조","각 부모 사건과 입력판을 거쳐 원문·정정과 다시 대조한다.","시각이 가까운 사건을 임의로 연결하지 않는다."],
["L447",10,11,"업무 흐름","처음 확인된 차이와 남은 공백을 권한자에게 돌린다.","독립 검토가 필요하면 수행자의 자체 판단으로 닫지 않는다."],
["L448",11,7,"기록 대조","이전 행을 살리고 정정이 어느 판과 수신처에 적용됐는지 조회한다.","답이 없는 수신처의 반영 여부는 열어 둔다."],
["L449",9,5,"업무 흐름","발송 직전에 정지와 철회 상태를 다시 검사한다.","정지 대상의 추가 발송을 막는다."],
["L450",9,2,"업무 흐름","보호 정지 해제는 독립 점검과 권한자의 명시 결정을 기다린다.","자료 도착이나 기한 만료만으로 재개하지 않는다."],
["L451",1,12,"업무 흐름","출발 문구와 인수 조건을 같은 요구 번호에 연결한다.","요구가 모호한 범위를 확정하지 않는다."],
["L452",12,13,"업무 흐름","한 요구의 설계·구현·시험과 승인 근거를 확인한다.","검토자가 비면 독립 판정을 보류한다."],
["L453",13,7,"업무 흐름","검토 근거를 인수권자에게 넘긴다.","시험 통과를 사람의 인수로 대신하지 않는다."],
["L454",14,12,"업무 흐름","바뀐 권·조·항에서 산출물과 다시 볼 시험을 찾는다.","구판의 위치와 승인을 새 판에 그대로 쓰지 않는다."],
["L455",15,10,"기록 대조","원장의 행을 통해 당시 근거와 나중의 정정을 따로 조회한다.","근거 확보 시점이 비면 당시의 판단을 복원할 수 없다."],
["L456",16,13,"업무 흐름","같은 판을 이식하고 독립 환경의 결과를 비교한다.","확인하지 못한 환경은 미확인으로 둔다."],
["L457",17,3,"기록 대조","반복 수행과 중계 비용을 살펴 기존 결과를 재사용할지 검토한다.","미측정을 비용 0으로 기록하지 않는다."],
["L458",18,13,"기록 대조","관찰과 합성 시험의 표본·분모·한계를 대조한다.","연구 결과를 실환경 인수 근거로 옮기지 않는다."]].map(([id,a,b,type,why,loss])=>({id,a,b,type,why,loss}));
const glyph=['','M-12-9H12V6H-1L-8 12V6H-12ZM-6-3H6M-6 1H1','M0-13L11-8V0Q10 8 0 13Q-10 8-11 0V-8ZM-5 0L-1 4L6-4','M-11-10H-4V-3H-11ZM4-10H11V-3H4ZM-4 5H4V12H-4ZM-7-3V1H7V-3M0 1V5','M-9-12H4L10-6V12H-9ZM4-12V-6H10M-4 1H5M-4 6H2','M-2-11H-11V11H-2M-5 0H12M6-6L12 0L6 6','M-12-8H12V9H-12ZM-11-7L0 1L11-7M2 7L6 11L14 2','M-12-7H12V10H-12ZM-6 1L-1 6L7-3M-8-11H8','M-10-4A11 11 0 1 1-11 4M-11-12V-3H-3M0-6V1L5 3','M-5-12H5L12-5V5L5 12H-5L-12 5V-5ZM-3-5V5M3-5V5','M-11-2A9 9 0 1 0 7-2A9 9 0 1 0-11-2M5 5L12 12M2-2H-6M-2-6L-6-2L-2 2','M-11 11L-9 4L6-11L11-6L-4 9ZM2-7L7-2M1 11H12','M-12-10H-5V-3H-12ZM5 3H12V10H5ZM-5-7H8V-1M-7 2V7H1','M-11-11H11V11H-11ZM-6 0L-2 4L6-5','M0-12L13-5L0 2L-13-5ZM-12 1L0 8L12 1M-11 7L0 13L11 7','M-12-10H-2L0-7L2-10H12V9H4L0 12L-4 9H-12ZM0-7V11M-8-4H-4M4-4H8','M-6-11L-12-5L-6 1M-12-5H10M6 11L12 5L6-1M12 5H-10','M-12 11V-11M-12 11H12M-6 5V-1M1 5V-9M8 5V-5','M-12 0Q0-16 12 0Q0 16-12 0ZM-4 0A4 4 0 1 0 4 0A4 4 0 1 0-4 0'];
const pad=n=>String(n).padStart(2,'0');
// ── 세 언어 ──────────────────────────────────────────────────────────
// 화면 · 도면 · 근거 · 누름말이 모두 고른 언어 하나로 나온다.
// 기능마다 [이름, 상자 안 숫자 밑에 한 줄로 들어가는 짧은 이름, 부품 셋, 하는 일].
// 용어는 공개한 백서 v0.5의 영어 · 스페인어판을 따른다(인계 handoff / traspaso, 정정 correction / corrección, 권한 authority / facultades …).
let tongue='ko';
// 전시가 지나는 경로. 0 회신이 빈 경로 · 1 정상 경로. walked는 이번 건이 실제로 지난 연결이다(없으면 가르지 않는다).
let track=0,walked=null;
const abroad={
 en:{features:[null,
  ['Original request','Request',['Request text','Interpretation check','Correction history'],'Preserve the original words and the location of every attachment. If the work would change depending on the interpretation, ask about the difference.'],
  ['Decision-making authority','Authority',['Rights holder','Permitted scope','Decision record'],'Distinguish the rights holder from the requester, and check the request against the permitted action, version, target and time limit. Only a person can widen the scope.'],
  ['Work assignment','Assignment',['Original case','Work branches','Actual acceptance'],'First look for results and ongoing work with the same purpose and version. In every branch, leave a place to record acceptance, handoff and completion.'],
  ['First result','First result',['Input version','Part performed','First result'],'Match the version assigned with the version actually used. Confirm the first result that was promised: a passage reviewed, a place changed or an effect produced.'],
  ['Exit check','Exit check',['Destination','Permission check','Dispatch evidence'],'Compare the actual destination with the permitted scope. If they differ, hold the dispatch. If material has gone out beyond that scope, stop its further use and look for evidence of recall for each recipient.'],
  ['Direct receipt','Receipt',['Request number','Version received','Scope accepted'],'Check the task, the version of the material and the designated recipient together. Count a direct receipt only when the recipient’s own reply states the request number, the version received and the scope accepted.'],
  ['Incorporation and acceptance','Acceptance',['Requirements','Places changed','Acceptance decision'],'For each item agreed, compare the places changed with the conditions still open. Confirm receipt, execution, incorporation and the person’s acceptance decision separately.'],
  ['Handoff recovery','Recovery',['Last evidence','Duplicate check','Next lookup'],'Use the original handoff key to look first for an effect already produced. If it is not known whether duplicates are prevented or a lookup is possible, hold off on resending and tell a person.'],
  ['Stop and resume','Stop',['Stop order','Receipt per target','Actual block'],'Distinguish waiting for material, the end of a delegation and a protective stop. Confirm the order, its receipt by each target and the actual block separately.'],
  ['Trace back','Trace back',['Result version','Scope delegated','Original sentence'],'Pin down the version and location of the result. Follow each parent event back, then read forward in time and mark where the evidence breaks off.'],
  ['Objection and correction','Objection',['Objection received','Reconsideration','Correction applied'],'Record the objection in the same case. Even after the person with authority decides, keep the original decision and link the change to its incorporation by each recipient.'],
  ['Process linkage','Process',['Requirement number','Deliverable','Traceability log'],'Keep the same requirement number from scope agreement through acceptance and operation. From a deliverable, look back to its design, requirement and source.'],
  ['Testing and audit','Audit',['Expected value','Observed result','Independent check'],'Compare expected and observed values. Keep the independent reviewer separate from the person authorized to accept the work, and hold any item missing from the original record.'],
  ['Baseline version','Baseline',['Previous version','Version in force','Places affected'],'Confirm which version applies and from when. Go from each changed provision to the documents, drawings, language editions and tests, then check back the other way.'],
  ['Ledger preservation','Ledger',['Original decision','Time obtained','Correction event'],'Separate the words that were sent from the facts that were confirmed, and append a record for each event. Distinguish registration status from the authority granted for the task.'],
  ['Portability','Portability',['Same input','Decisions compared','Fallback route'],'Even when the provider changes, compare decisions under the same version and authority. Record unsupported behavior and the fallback route.'],
  ['Cost measurement','Costs',['Span measured','Units compared','Remaining burden'],'Measure the cost and time taken up by repeated work, relaying and delay. Distinguish actual spending, estimates and what has not been measured.'],
  ['Research and observation','Research',['Scope observed','Synthetic conditions','Verification limits'],'Read the research question with the source, period and denominator of its evidence. Distinguish observation, synthetic tests and hypotheses, and state the limits of what has been shown.']],
 links:{
  L435:['Match the request and its attachments with the scope the rights holder delegated.','Only actions with unclear permission have to wait.'],
  L436:['Using the permitted input and version, decide on the branches and who takes each one.','Any assignment that goes beyond the authority granted is put on hold.'],
  L437:['Record why the work was done alone, shared or reused, and gather the results.','Only merging that depends on an earlier result is put on hold.'],
  L438:['Match the version that was checked with the version to be submitted.','If they differ, the submission version is checked again.'],
  L439:['Pass on the version at the exit and the dispatch record for each actual destination.','Permission to send does not by itself confirm that anything was sent.'],
  L440:['At the next place to confirm receipt, look for the first result for that input version.','Receipt alone does not count as a first result.'],
  L441:['If there is no direct reply, the party designated in advance to handle recovery looks up the existing case.','A missing reply is not turned into a failure or copied into a new case.'],
  L442:['A late reply with the same key is counted only once.','No authority to begin a new action is created.'],
  L443:['Compare the places before and after the change with the effect for each recipient.','The first result is kept distinct from the final acceptance conditions.'],
  L444:['Look up receipt and incorporation as separate records.','If one of them is empty, the other is not erased.'],
  L445:['Pin down the version and location of the result in question.','If the evidence before it is missing, the cause is unconfirmed.'],
  L446:['Go back through each parent event and input version, and check the result again against the original words and corrections.','Events are not linked merely because they are close in time.'],
  L447:['Refer the first confirmed difference and the remaining gaps to the person with authority.','If independent review is needed, the case is not closed on the judgment of whoever did the work.'],
  L448:['Keep the earlier entry, and look up the version and recipients to which the correction was applied.','If a recipient has not replied, whether it applied the correction is left open.'],
  L449:['Just before sending, check again whether a stop or withdrawal is in force.','Further sending is blocked for any target under a stop.'],
  L450:['A protective stop is lifted only after an independent check and an explicit decision by the person with authority.','Work does not resume just because material has arrived or a time limit has expired.'],
  L451:['Link the original wording and the acceptance conditions to the same requirement number.','A scope whose requirement is ambiguous is not treated as settled.'],
  L452:['Confirm the design, implementation, tests and approval evidence for one requirement.','If there is no reviewer, the independent decision is put on hold.'],
  L453:['Hand the review evidence to the person authorized to accept the work.','Passing a test does not replace acceptance by a person.'],
  L454:['From the volume, article or paragraph that changed, find the deliverables and the tests to repeat.','Locations and approvals from the old version are not carried over to the new one as they are.'],
  L455:['Through the ledger entries, look up the evidence as it stood at the time and the later corrections separately.','If the time the evidence was obtained is missing, the decision made then cannot be reconstructed.'],
  L456:['Move the same version across and compare the results in an independent environment.','An environment that could not be checked stays unconfirmed.'],
  L457:['Look at the cost of repeated work and relaying, and consider whether to reuse an existing result.','What was not measured is not recorded as zero cost.'],
  L458:['Compare the samples, denominators and limits of observations and synthetic tests.','Research results are not used as grounds for acceptance in a real environment.']},
 story:[['Original request','Request'],['Decision-making authority','Authority'],['Work assignment','Assign'],['First result','First result'],['Exit check','Exit check'],['Dispatch','Dispatch'],['Relay records','Relay'],['Direct receipt','Receipt'],['One left to confirm','One left'],['Handoff recovery','Recovery'],['Records compared','Compare'],['Incorporation and acceptance','Accept'],['Trace back','Trace back'],['Back to the request','The request'],['Missing condition','Omission']]},
 es:{features:[null,
  ['Petición original','Petición',['Texto original','Interpretación cotejada','Historial de correcciones'],'Se conservan las palabras originales y la ubicación de cada adjunto. Si el trabajo cambia según cómo se interpreten, se pregunta por esa diferencia.'],
  ['Facultad de decidir','Facultades',['Titular del derecho','Alcance permitido','Registro de decisiones'],'Se distingue entre el titular del derecho y quien hace la petición, y se cotejan la acción, la versión, el objeto y el plazo permitidos. La decisión de ampliar el alcance corresponde a una persona.'],
  ['Reparto del trabajo','Reparto',['Expediente original','Ramas de trabajo','Aceptación efectiva'],'Primero se buscan resultados y trabajos en curso con el mismo fin y la misma versión. En cada rama se deja un lugar para anotar la aceptación, el traspaso y el cierre.'],
  ['Primer resultado','Resultado',['Versión de entrada','Parte realizada','Primer resultado'],'Se cotejan la versión asignada y la que se usó realmente. Se confirma el primer resultado prometido: un pasaje revisado, un punto modificado o un efecto producido.'],
  ['Control de salida','Salida',['Destino','Cotejo de permisos','Constancia de envío'],'Se coteja el destino efectivo con el alcance permitido. Si no coinciden, el envío queda en suspenso. Si ya hubo una salida fuera de ese alcance, se detiene todo uso posterior y se busca constancia de la retirada en cada destinatario.'],
  ['Recepción directa','Recepción',['Número de petición','Versión recibida','Alcance asumido'],'Se cotejan a la vez el trabajo, la versión y el destinatario designado. Solo cuenta como recepción directa la respuesta en la que el propio destinatario indica el número de petición, la versión recibida y el alcance que asume.'],
  ['Aplicación y aceptación','Aceptación',['Requisitos','Puntos modificados','Decisión de aceptar'],'Para cada elemento acordado se cotejan los puntos modificados con las condiciones pendientes. La recepción, la ejecución, la aplicación y la decisión humana de aceptar se confirman por separado.'],
  ['Recuperación del traspaso','Recuperación',['Última constancia','Control de duplicados','Próxima consulta'],'Con la clave del traspaso original se buscan primero los efectos ya producidos. Si no se sabe si se evitan los duplicados o si es posible la consulta, se aplaza el reenvío y se avisa a una persona.'],
  ['Parada y reanudación','Parada',['Orden de parada','Recepción por destino','Bloqueo efectivo'],'Se distinguen la espera de material, el fin de la delegación y la parada de protección. Se confirman por separado la orden, su recepción en cada destino y el bloqueo efectivo.'],
  ['Rastreo','Rastreo',['Versión del resultado','Alcance delegado','Primera frase'],'Se fijan la versión y la ubicación del resultado. Se retrocede por cada suceso del que deriva, se vuelve a leer en orden cronológico y se marca dónde se interrumpe la constancia.'],
  ['Objeción y corrección','Objeción',['Objeción recibida','Nueva decisión','Corrección aplicada'],'La objeción se anota en el mismo expediente. Tras la decisión de la persona facultada, se conserva la decisión original y se vincula el cambio con su aplicación en cada destinatario.'],
  ['Enlace del proceso','Proceso',['Número de requisito','Entregable','Registro de trazabilidad'],'Se mantiene el mismo número de requisito desde el acuerdo de alcance hasta la aceptación y la operación. Desde un entregable se consultan, en sentido inverso, su diseño, su requisito y su fuente.'],
  ['Pruebas y auditoría','Auditoría',['Valor esperado','Resultado observado','Control independiente'],'Se cotejan los valores esperados y los observados. Quien revisa de forma independiente no es quien acepta el resultado, y queda en suspenso todo lo que no figure en el registro original.'],
  ['Versión de referencia','Referencia',['Versión anterior','Vigencia','Puntos afectados'],'Se confirma qué versión se aplica y desde cuándo. De cada disposición modificada se pasa a los documentos, las figuras, los idiomas y las pruebas, y después se coteja en sentido inverso.'],
  ['Conservación del registro maestro','Registro',['Decisión original','Hora de obtención','Suceso de corrección'],'Se separa lo que se dijo de lo que se comprobó y se añade una anotación por suceso. Se distingue entre estar inscrito y tener facultades para un trabajo concreto.'],
  ['Portabilidad','Portabilidad',['Misma entrada','Decisiones cotejadas','Vía alternativa'],'Aunque cambie el proveedor, las decisiones se cotejan a igualdad de versión y de facultades. Se anotan las funciones no admitidas y la vía alternativa.'],
  ['Medición de costes','Costes',['Tramo medido','Unidades cotejadas','Carga restante'],'Se miden el dinero y el tiempo que consumen la repetición, la intermediación y la demora. Se distinguen el gasto real, las estimaciones y lo que no se ha medido.'],
  ['Investigación y observación','Estudio',['Ámbito de observación','Condiciones ficticias','Límites de verificación'],'Se lee la pregunta de investigación junto con la fuente, el periodo y el denominador de sus datos. Se distinguen la observación, el ensayo con datos ficticios y la hipótesis, y se declaran los límites de lo demostrado.']],
 links:{
  L435:['Se cotejan la petición y sus adjuntos con el alcance que delegó el titular del derecho.','Solo quedan a la espera las acciones cuyo permiso no está claro.'],
  L436:['Con la entrada y la versión permitidas se fijan las ramas y quién se ocupa de cada una.','Queda en suspenso todo reparto que exceda esas facultades.'],
  L437:['Se anota por qué el trabajo se hizo en solitario, se repartió o se reutilizó, y se reúnen los resultados.','Solo queda en suspenso la recopilación que necesita un resultado previo.'],
  L438:['Se cotejan la versión revisada y la que se va a entregar.','Si difieren, se vuelve a revisar la versión de entrega.'],
  L439:['Se transmiten la versión comprobada a la salida y el registro de envío de cada destino efectivo.','El permiso de envío no confirma por sí solo que se haya enviado.'],
  L440:['En el siguiente punto que recibió el traspaso se busca el primer resultado de esa versión de entrada.','La recepción por sí sola no cuenta como primer resultado.'],
  L441:['Si no hay respuesta directa, la parte designada de antemano para la recuperación consulta el expediente existente.','La falta de respuesta no se convierte en un fallo ni se duplica en un expediente nuevo.'],
  L442:['Una respuesta tardía con la misma clave se cuenta una sola vez.','No otorga facultad para iniciar una acción nueva.'],
  L443:['Se cotejan los puntos modificados, antes y después del cambio, con el efecto en cada destinatario.','El primer resultado se distingue de las condiciones finales de aceptación.'],
  L444:['La recepción y la aplicación se consultan en registros distintos.','Si uno está vacío, el otro no se borra.'],
  L445:['Se fijan la versión y la ubicación del resultado en cuestión.','Si falta la constancia anterior, la causa queda sin confirmar.'],
  L446:['El resultado se vuelve a cotejar con el texto original y sus correcciones, pasando por cada suceso del que deriva y por cada versión de entrada.','No se enlazan sucesos solo porque estén próximos en el tiempo.'],
  L447:['La primera diferencia confirmada y las lagunas pendientes se remiten a la persona facultada.','Si hace falta una revisión independiente, el caso no se cierra por decisión de quien hizo el trabajo.'],
  L448:['Se conserva la anotación anterior y se consulta a qué versión y en qué destinatarios se aplicó la corrección.','Si un destinatario no ha respondido, queda por confirmar si ha aplicado la corrección.'],
  L449:['Justo antes de enviar se comprueba de nuevo si hay una parada o una revocación en vigor.','Se impiden nuevos envíos de todo lo que esté detenido.'],
  L450:['Una parada de protección no se levanta hasta contar con una comprobación independiente y la decisión expresa de la persona facultada.','La llegada de material o el fin de un plazo no bastan para reanudar el trabajo.'],
  L451:['Las palabras de partida y las condiciones de aceptación se vinculan al mismo número de requisito.','No se da por fijado un alcance cuyo requisito sea ambiguo.'],
  L452:['Se comprueban el diseño, la implementación, las pruebas y la constancia de aprobación de un mismo requisito.','Si no hay quien revise, el dictamen independiente queda en suspenso.'],
  L453:['La constancia de la revisión se entrega a quien decide si se acepta el resultado.','Superar una prueba no sustituye la aceptación por parte de una persona.'],
  L454:['A partir del volumen, artículo o apartado modificado se buscan los entregables y las pruebas que hay que repetir.','Las ubicaciones y aprobaciones de la versión anterior no se trasladan sin más a la nueva.'],
  L455:['Mediante los asientos del registro maestro se consultan por separado los datos de entonces y las correcciones posteriores.','Si no consta cuándo se obtuvieron los datos, no se puede reconstruir la decisión de entonces.'],
  L456:['Se traslada la misma versión y se cotejan los resultados obtenidos en un entorno independiente.','El entorno que no se pudo comprobar queda sin confirmar.'],
  L457:['Se examina el coste de repetir y de intermediar, y se valora reutilizar un resultado existente.','Lo que no se ha medido no se anota como coste cero.'],
  L458:['Se cotejan las muestras, los denominadores y los límites de las observaciones y de los ensayos con datos ficticios.','Los resultados de investigación no se usan como base para la aceptación en un entorno real.']},
 story:[['Petición original','Petición'],['Facultad de decidir','Facultades'],['Reparto del trabajo','Reparto'],['Primer resultado','Resultado'],['Control de salida','Salida'],['Envío','Envío'],['Registros intermedios','Tránsito'],['Recepción directa','Recepción'],['Falta un destino','Falta uno'],['Recuperación del traspaso','Recuperar'],['Cotejo de registros','Cotejo'],['Aplicación y aceptación','Aceptación'],['Rastreo','Rastreo'],['Vuelta a la petición','Al origen'],['Condición omitida','Omisión']]}
};
// 그림 안에 적히는 말
const say={
 ko:{request:'요청 01',check:'기록 대조',first:'가',second:'나',sent:'발신',relay:'중개 접수',got:'✓ 직접 수령',open:'? 수령 미확인',
  ask:'처음 말',hand:'인계문',lead:'정정본을 두 곳에 보내고,',blank:'이 자리에 어떤 말이 빠졌을까요?',both:'두 기록에 있음',send:'두 곳에 정정본 발송',lost:'인계문에서 빠진 조건',cause:'나의 미회신 원인  ·  미확인',kept:'인계문에도 남은 조건',same:'처음 말과 인계문이 같습니다',mended:'정정으로 곁에 덧붙임  ·  나의 수령은 미확인',normal:'정상 경로',open3:'미확인',
  part:'벌려서 원문 보기',stack:'두 기록을 위아래로 겹치기',slide:'두 기록을 서로 끌어 겹치기',drag:'빛점을 좌우로 끌기',scrub:'빛점을 좌우로 끌어 되짚기',match:'끌어서 겹치거나 벌리기',
  probe:'인계문에서 어떤 조건이 빠졌는지 짚어 볼 차례입니다.',job:'합성 업무',back:'결과에서 원문으로',stops:n=>'경로 '+n+'곳',look:'열어 보기  +',center:'선택한 기능 열기',proof:'근거 펼치기',unfold:(name,i)=>name+' · '+pad(i)+' 열기',link:(a,b)=>a+'에서 '+b+'로'},
 en:{request:'Request 01',check:'Records compared',first:'A',second:'B',sent:'Dispatch',relay:'Relay record',got:'✓ Direct receipt',open:'? Receipt unconfirmed',
  ask:'Original request',hand:'Handoff note',lead:'Send the corrected version to both destinations,',blank:'Which words are missing here?',both:'In both records',send:'Send the corrected version to both',lost:'Condition missing from the handoff note',cause:'Why B has not replied  ·  Unconfirmed',kept:'Condition kept in the handoff note',same:'The handoff note matches the original request',mended:'Correction appended beside it  ·  Receipt by B unconfirmed',normal:'Normal path',open3:'unconfirmed',
  part:'Pull apart to read the originals',stack:'Slide the two records together',slide:'Drag the two records together',drag:'drag the light point left or right',scrub:'Drag the light point left or right to retrace the flow',match:'Drag to join or separate',
  probe:'Now find the condition that the handoff note left out.',job:'Synthetic case',back:'From result to request',stops:n=>n+' stops',look:'Open  +',center:'Open the selected function',proof:'Show the source',unfold:(name,i)=>'Open '+pad(i)+' · '+name,link:(a,b)=>'From '+a+' to '+b},
 es:{request:'Petición 01',check:'Cotejo de registros',first:'A',second:'B',sent:'Envío',relay:'Registro intermedio',got:'✓ Recepción directa',open:'? Recepción sin confirmar',
  ask:'Petición original',hand:'Texto del traspaso',lead:'Envía la versión corregida a ambos destinos',blank:'¿Qué palabras faltan aquí?',both:'En ambos registros',send:'Enviar la versión corregida a ambos destinos',lost:'Condición que falta en el traspaso',cause:'Por qué B no ha respondido  ·  Sin confirmar',kept:'Condición que se conserva en el traspaso',same:'El texto del traspaso coincide con la petición original',mended:'Corrección añadida al lado  ·  Recepción de B sin confirmar',normal:'Recorrido normal',open3:'sin confirmar',
  part:'Sepáralos para leer los originales',stack:'Junta los dos registros',slide:'Arrastra para juntar los dos registros',drag:'arrastra el punto de luz a los lados',scrub:'Arrastra el punto de luz a los lados para recorrer el flujo',match:'Arrastra para juntar o separar',
  probe:'Ahora toca encontrar la condición que falta en el texto del traspaso.',job:'Caso ficticio',back:'Del resultado a la petición',stops:n=>n+' pasos',look:'Abrir  +',center:'Abrir la función elegida',proof:'Mostrar la fuente',unfold:(name,i)=>'Abrir '+pad(i)+' · '+name,link:(a,b)=>'De '+a+' a '+b}
};
const word=()=>say[tongue];
const lexicon=Object.fromEntries(Object.entries(abroad).map(([code,a])=>[code,a.features.map((f,i)=>f&&({name:f[0],tag:f[1],bits:f[2],action:f[3]}))]));
const fn=n=>tongue==='ko'?features[n]:lexicon[tongue][n];
const tagOf=n=>fn(n).tag||fn(n).name;
const told=e=>{const x=abroad[tongue]?.links[e.id];return x?{...e,why:x[0],loss:x[1]}:e};
// 근거의 쪽은 아직 공개하지 않은 전권의 것이라 싣지 않는다.
const basis=()=>({ko:'백서 전권 · 쓰는 중',en:'White paper, full set of volumes · still being written',es:'Libro blanco, conjunto de los volúmenes · en redacción'})[tongue];
// 글자 폭의 어림값. 도면(SVG)의 상자에 이름이 들어가도록 글자 크기를 줄일 때 쓴다.
const ems=s=>[...String(s)].reduce((a,ch)=>a+(/[\u1100-\uffdc]/.test(ch)?.98:/[ iljtfr.,·'’]/.test(ch)?.33:/[mwMW]/.test(ch)?.88:/[A-Z0-9]/.test(ch)?.66:.56),0);
const fitTo=(s,size,room)=>Math.min(size,Math.floor(room/ems(s)*10)/10);

// ── 바탕 ─────────────────────────────────────────────────────────────
// 사이트가 고른 때(밤 · 새벽 · 종이)의 바탕색 --bg 를 읽어, 위 · 본문 · 아래가 한 바탕이 되게 한다.
// 종이에서는 화면을 통째로 뒤집지 않고, 밤빛 하나마다 짝이 되는 잉크로 그린다.
let skin={light:false,ground:[15,19,24]};
const channels=s=>{
 const t=String(s||'').trim(),m=t.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i),f=t.match(/rgba?\(([^)]+)\)/i);
 if(m){const x=m[1].length===3?[...m[1]].map(v=>v+v).join(''):m[1];return [0,2,4].map(i=>parseInt(x.slice(i,i+2),16))}
 return f?f[1].split(/[ ,/]+/).slice(0,3).map(Number):null
};
const readSkin=()=>{
 const ground=channels(getComputedStyle(document.documentElement).getPropertyValue('--bg'))||[15,19,24];
 skin={light:ground[0]*.299+ground[1]*.587+ground[2]*.114>140,ground};inkOf.clear()
};
const wash=a=>'rgba('+skin.ground.join(',')+','+a+')';
const inks={
 // 선과 글
 '#62d9ff':'#296579','#72ffe0':'#1e5f4e','#d9faff':'#24302f','#ffc372':'#8a4a10','#ff9059':'#a83f17','#f5fdff':'#201f1c','#b5dae4':'#4f4c45',
 '#97cfd4':'#35646a','#fff6df':'#5a2c06','#b6fbf7':'#1e5f4e','#ffdaa7':'#6e3708',
 // 상자
 '#67320f':'#f4d3ab','#064354':'#d3e3da','#092539':'#f3efe3','#092e49':'#d5d8ce','#974723':'#e8bd90','#14445b':'#dde0d5','#103449':'#c3cbc4','#1886ae':'#9dbfc2','#041c2c':'#f8f5ec',
 '#18527b':'#d3e0e2','#15777c':'#d2e7dd','#0c4964':'#cbd9d6','#46b8e0':'#4e8493',
 // 판과 글 상자
 '#051a28':'#f8f4ea','#031623':'#f3eee2','#0b3449':'#f8f5ec','#061f34':'#f3eee2','#041625':'#ece6d9','#19506e':'#e4ece6','#09293c':'#f5f1e6','#041c2e':'#ede8db',
 '#0b484d':'#e0ebe2','#422e21':'#f5e4ce','#042135':'#f5f1e6','#041323':'#ede8db','#7b4a20':'#f0cd9f','#021525':'#f3eee2','#041623':'#f3eee2',
 // 시간 띠
 '#614223':'#f5d6a8','#543623':'#edc48f','#0b3a55':'#e6e8de','#125275':'#d0dad4',
 // 은은한 물
 '#127092':'#b3cdcb','#145680':'#c6d3cf','#107b84':'#bcd4ca','#04bada':'#8fbdbd','#088ed0':'#9cc2c8','#042e47':'#f1ede1','#0aa597':'#a9cfc3','#59c7f9':'#6f9a9f','#4ba7d5':'#7fa3a5','#3688ba':'#7fa3a5',
 // 도면
 '#965237':'#f4d3ab','#3f2c2c':'#f0cd9f','#633f2d':'#f4d3ab','#5f3424':'#f4d3ab','#2c826f':'#d3e3da','#123c40':'#c9ddd2','#164b46':'#d3e3da','#143f40':'#d3e3da','#152f37':'#e4ece6','#5fb8a5':'#2f7a66','#6f8da0':'#8a9694',
 '#0c151d':null,'#ecfffa':'#fffdf6','#d2fff4':'#17483b','#051726':'#efeadd','#d9e8e6':'#201f1c','#74f7da':'#1e5f4e','#8da7b1':'#565b57','#ffbc7f':'#8a4a10','#95c6f9':'#1f5b86'
};
const inkOf=new Map();
// 짝을 정하지 않은 색은 사이트의 다른 작품이 종이 때에 쓰는 셈과 같다: 밝기를 뒤집고 색상은 두고, 밤의 바탕이 종이의 바탕이 되게 맞춘다.
function turned(hex){
 const over=v=>{const [R,G,B]=v.map(x=>255-x);return [-.574*R+1.43*G+.144*B,.426*R+.43*G+.144*B,.426*R+1.43*G-.856*B].map(x=>Math.max(0,Math.min(255,x)))};
 const base=over([12,21,29]);
 return '#'+over(channels(hex)).map((v,i)=>Math.round(Math.max(0,Math.min(255,v*skin.ground[i]/base[i]))).toString(16).padStart(2,'0')).join('')
}
function K(col){
 if(!skin.light||typeof col!=='string'||col[0]!=='#')return col;
 const key=col.slice(0,7).toLowerCase();let v=inkOf.get(key);
 if(!v){v=inks[key]||turned(key);inkOf.set(key,v)}
 return v+col.slice(7)
}
const related=n=>edges.filter(e=>e.a===n||e.b===n);
const pathEdges=points=>points.slice(1).map((v,i)=>edges.find(x=>x.a===points[i]&&x.b===v));
const modes=['A','B','C'];

const cases=[{pick:6,path:[1,2,3,4,5,6,8],trace:[6,7,10,1]},{pick:6,path:[1,2,3,4,5,6,7],trace:[6,7,10,1]}];
const forms=[{t:'회전판'},{t:'층별 단면'},{t:'업무 노선도'}], scenes=['전체 보기','열어 보기','뒷면 배선','업무 흐름','되짚기'];
function normal(s){
 const f=[0,1,2].includes(+s.f)?+s.f:0,m=scenes[+s.m]?+s.m:0,c=cases[s.c]?+s.c:track,n=features[+s.n]?+s.n:cases[c].pick;
 const es=related(n), edge=es.find(e=>e.id===s.e)||es.find(e=>n===6&&e.id==='L441')||es.find(e=>e.a===n)||es[0];
 return {f,m,c,n,e:edge.id}
}


function diagram(st,id='figure',mini=false){
 const {f,m,c,n,e}=normal(st), job=cases[c], mode=m, isOpen=m===1, back=m===2, run=m===3, trace=m===4;
 const route=trace?job.trace:run?job.path:[], pathway=pathEdges(route).map(l=>l.id), chosen=edges.find(v=>v.id===e);
 // 도면의 바탕도 사이트의 바탕색으로(새벽에 검은 네모가 떠 보이던 것). 종이에서는 K()가 같은 값으로 바꾼다.
 const base=skin.light?'#0c151d':'rgb('+skin.ground.join(',')+')';
 const ink='#d9e8e6',teal='#74f7da',dim='#8da7b1',amber='#ffbc7f',ice='#95c6f9',live=trace?amber:teal;
 const A=(i)=>n===i, inRoute=i=>route.includes(i), isEnd=i=>back&&(chosen.a===i||chosen.b===i);
 const hot=i=>run||trace?inRoute(i):back?isEnd(i):A(i);
 const tone=i=>hot(i)?live:A(i)?ice:'#638b96';
 const round=x=>Math.round(x*10)/10, pt=(x,y)=>round(x)+' '+round(y);
 const el=(tag,atts,body='')=>'<'+tag+' '+atts+'>'+body+'</'+tag+'>';
 const style=(fill,stroke,w,extra)=>' fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" '+extra;
 const line=(d,stroke=dim,w=1,fill='none',extra='')=>el('path','d="'+d+'"'+style(fill,stroke,w,extra));
 const circle=(x,y,r,fill='none',stroke='none',w=1,extra='')=>el('circle','cx="'+round(x)+'" cy="'+round(y)+'" r="'+r+'"'+style(fill,stroke,w,extra));
 const rect=(x,y,w,h,r,fill,outline='none',sw=1)=>el('rect','x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"'+style(fill,outline,sw,''));
 const txt=(x,y,t,sz=15,col=ink,anchor='middle',weight=500,more='')=>el('text','x="'+round(x)+'" y="'+round(y)+'" fill="'+col+'" font-weight="'+weight+'" text-anchor="'+anchor+'" font-size="'+sz+'" '+more,t);
 const dot=(x,y,col,r=4)=>circle(x,y,r+4,'#0a171e',col,1)+circle(x,y,r,col);
 const move=(x,y,body,more='')=>el('g','transform="translate('+pt(x,y)+') '+more+'"',body);
 const symbol=(i,x,y,col,size=1)=>move(x,y,line(glyph[i],col,1.7,'none','stroke-linejoin="round" stroke-linecap="round"'),'scale('+size+')');
 const grad=name=>'url(#'+id+name+')';
 const g=(name,a,b,x=0,y=1)=>'<linearGradient id="'+id+name+'" x2="'+x+'" y2="'+y+'"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
 const roving=/^(packet|relay|trail|halo|echo|dot|scan|read)/;
 const fx=(kind,body)=>mini&&roving.test(kind)?'':el('g','data-fx="'+kind+'" pointer-events="none"',body);
 const drift=(kind,body)=>el('g','data-fx="'+kind+'"',body);
 const action=(act,l,b,cls='part')=>el('g',mini?'':'class="'+cls+'" role="button" tabindex="0" aria-label="'+l+'" data-go="'+act+'"',b);
 const node=(i,b)=>action('n:'+i,word().unfold(fn(i).name,i),b);
 const glint=(x,y,r,col=live)=>circle(x,y,r*2.7,col,'none',0,'opacity=".14"')+circle(x,y,r*1.55,col,'none',0,'opacity=".36"')+circle(x,y,r,'#ecfffa',col,1.7);
 const defs='<defs>'+g('face','#284452','#0c1c25',.65,1)+g('sel','#2c826f','#123c40',.55,1)+g('warm','#965237','#3f2c2c',.5,1)+g('wall','#142b39','#040f17',.1,1)+g('steel','#73909a','#203944',.3,1)+g('blank','#203746','#0e1b25',.7,.8)+
 '<radialGradient id="'+id+'halo"><stop stop-color="#164a50" stop-opacity=".55"/><stop offset="1" stop-color="#0d171e" stop-opacity="0"/></radialGradient><pattern id="'+id+'grid" patternUnits="userSpaceOnUse" width="28" height="28"><path d="M0 28V0H28" fill="none" stroke="#6e9ca6" stroke-width=".6" opacity=".15"/><circle cx="0" cy="0" r="1.1" fill="#42606c" opacity=".56"/></pattern></defs>';
 let s=rect(0,0,900,600,0,base)+rect(0,0,900,600,0,grad('grid'))+circle(450,296,392,grad('halo'));
 for(const x of [22,878])for(const y of [22,578])s+=line('M'+pt(x-6,y)+'h12M'+pt(x,y-6)+'v12','#547380',1.4);
 const activeFill=i=>hot(i)?grad(trace?'warm':'sel'):grad('face');
 const startX=450, startY=299;
 const polar=(d,r,x=startX,y=startY)=>[x+Math.sin(d*Math.PI/180)*r,y-Math.cos(d*Math.PI/180)*r];
 const pp=(d,r)=>pt(...polar(d,r));
 const arc=(d,a,b)=>'M'+pp(d-9.35,b)+'A'+b+' '+b+' 0 0 1 '+pp(d+9.35,b)+'L'+pp(d+9.35,a)+'A'+a+' '+a+' 0 0 0 '+pp(d-9.35,a)+'Z';
 const orbit=i=>(i-.5)*20;
 const legs=[],loc=[];
 function cord(edge,d,frac,coords){
   const focused=back&&edge.id===e, lit=focused||pathway.includes(edge.id), ahead=back&&(edge.a===n||edge.b===n);
   const been=walked?.has(edge.id),off=walked&&!been&&!lit;
   let col=lit?live:ahead?(off?'#6f8da0':ice):been?'#5fb8a5':'#476875';
   const dash=off&&ahead?'stroke-dasharray="2 6"':edge.type==='기록 대조'?'stroke-dasharray="6 6"':'';
   if(!lit&&!ahead&&!been&&edge.type==='기록 대조')col='#8b7a61';
   const [x,y,dx,dy]=frac, rot=Math.atan2(dy,dx)*180/Math.PI;
   let b=line(d,'#07121a',lit?10:6)+line(d,col,lit?4.4:ahead?(off?2:3.4):been?2.8:2,'none',dash)+
    (lit||ahead||f===2?move(x,y,line('M-6 -5L3 0L-6 5',col,2.4,base,'stroke-linejoin="round"'),'rotate('+rot+')'):'');
   const order=pathway.indexOf(edge.id);
   if(lit||ahead&&!off){
     const total=Math.max(1,pathway.length), index=order<0?0:order;
     const kind=(lit?'packet':'relay')+' '+index+' '+total+' '+coords.map(round).join(' ');
     const pulse=lit?live:ahead?ice:teal;
     b+=fx(kind,glint(0,0,lit?5.8:3.2,pulse));
     if(lit)b+=fx('trail '+index+' '+total,line(d,pulse,9,'none','pathLength="1" stroke-dasharray="0.16 1" stroke-linecap="round" opacity=".37"'));
   }
   const hit=line(d,'transparent',15,'none','pointer-events="stroke"');
   legs.push([lit?2:ahead?1:0,(back||lit)?action('wire:'+edge.id,word().link(fn(edge.a).name,fn(edge.b).name),b+hit,'wire'):b])
 }
 function network(){
   for(let link of edges){
     if(!back&&f!==2&&!pathway.includes(link.id))continue; if(f===2&&m===0&&link.type==='기록 대조')continue;
     const u=link.a,v=link.b,[x,y]=loc[u],[X,Y]=loc[v];
     let l=x,h=y,k=X,j=Y;
     if(f===0){
       const ra=link.id==='L442'?130:link.id==='L441'?72:29;
       [l,h]=polar(orbit(u),ra); [k,j]=polar(orbit(v),ra);
     }
     if(f===1){
       const bend=link.id==='L442'?-120:link.id==='L441'?90:(X>x?1:-1)*Math.min(112,Math.max(48,Math.abs(Y-y)*.4));
       if(Math.abs(Y-y)<45){h-=55;j-=55;l+=(X-x)*.33;k-=(X-x)*.33}
       else{l+=bend;k+=bend;h+=(Y-y)*.4;j-=(Y-y)*.4}
     }
     if(f===2){
       if(link.id==='L446'){l=209;h=494;k=97;j=454;}else if(link.id==='L450'){l=270;h=425;k=198;j=410;}else if(link.id==='L443'){l=496;h=363;k=598;j=409;}else if([440,448].includes(+link.id.slice(1))){
         const off=({440:78,448:-70})[+link.id.slice(1)];
         l=x+(X-x)*.28;k=X-(X-x)*.28;h=y+off;j=Y+off;
       }else if(link.id==='L442'||link.id==='L441'){l+=link.id==='L442'?26:-26;k+=link.id==='L442'?26:-26;h=y+(Y-y)*.34;j=Y-(Y-y)*.34}
       else if(Math.abs(Y-y)>110&&Math.abs(x-X)>60){l=(x+X)/2;k=l}
       else{l=x+(X-x)/3;h=y+(Y-y)/3;k=x+(X-x)*2/3;j=y+(Y-y)*2/3}
     }
     cord(link,'M'+pt(x,y)+'C'+pt(l,h)+' '+pt(k,j)+' '+pt(X,Y),[(x+3*l+3*k+X)/8,(y+3*h+3*j+Y)/8,X+k-x-l,Y+j-y-h],[x,y,l,h,k,j,X,Y])
   }
   return legs.sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join('')
 }
 function loupe(x,y,i,small=false){
   const obj=fn(i), col=teal;
   let b=circle(0,0,110,'#09151b','#345561',1.6)+circle(0,0,101,'none',col,1.5,'stroke-dasharray="1 6"')+circle(0,0,95,grad('blank'),'#355663');
   b+=symbol(i,0,-64,col,.79)+txt(0,-31,obj.name,fitTo(obj.name,18,150),ink,'middle',700);
   obj.bits.forEach((bit,k)=>{
      const Y=k*29;
      b+=rect(-70,Y-17,140,25,4,'#11242c','#385462')+txt(-58,Y+1,'0'+(k+1),12,col,'start')+txt(15,Y+1,bit,fitTo(bit,14.5,96),ink)
   });
   b+=fx('read',rect(-70,-17,140,25,4,'none',teal,2.1));
   return action('refs',word().proof,move(x,y,drift('lens',b),small?'scale(.88)':''))
 }

 if(f===0){
   s+=circle(450,306,258,'#07111a','#263c49',2)+circle(450,299,257,'#12232f','#79949b',1.2)+circle(450,299,248,'none','#335360',7)+circle(450,299,236,'#07141c','#6c8892')+circle(450,299,139,'#0d2029','#284957',2);
   for(let a=0;a<360;a+=2)s+=line('M'+pp(a,243)+'L'+pp(a,a%10===0?256:249),a%10===0?'#a4bdc4':'#47616d',a%10===0?1.8:1);
   for(let i=1;i<=18;i++){
     let a=orbit(i);
     loc[i]=polar(a,back?162:138);
     s+=line(arc(a,back?169:146,232),'#192e39',1,'#091319');
   }
   const sectors=[];
   for(let i=1;i<=18;i++){
     const a=orbit(i),shift=isOpen&&A(i)?23:0,mid=back?199:188,rad=back?172:146;
     let off=polar(a,shift,0,0), col=tone(i), lit=hot(i);
     let b=move(0,5,line(arc(a,rad,232),'#101f29',1,grad('wall')))+line(arc(a,rad,231),lit?live:'#50707c',lit?2:1,activeFill(i));
     b+=line('M'+pp(a-8.3,225)+'A225 225 0 0 1 '+pp(a+8.3,225),lit?live:'#7697a0',lit?3:1.25);
     if(back){b+=line('M'+pp(a,191)+'L'+pp(a,162),col,2)+dot(...polar(a,162),lit?live:'#94a9b0',4)}
     else{b+=symbol(i,...polar(a,190),lit?'#d2fff4':'#bbd1d7',1.06)+circle(...polar(a,157),3.4,lit?live:'#517c84','#101c20',1)}
     if(A(i)) b+=circle(...polar(a-6,214),2.6,ice);
     if(back)b+=txt(...[polar(a,207)[0],polar(a,207)[1]+5],pad(i),15,lit?ink:dim);
     if(isOpen&&A(i))b=drift('extract '+off[0]+' '+off[1],b);
     b=move(...off,b);
     let right=i<=9,t=right?1:-1,order=right?i-1:18-i,yy=61+order*59.5;
     const [x1,y1]=polar(a,235+shift),x2=right?729:171,tx=right?746:154;
     const bend=polar(a,268+shift*.5);
     if(isOpen&&A(i))b+=line('M'+pp(a,231)+'L'+pt(x1,y1),live,1.8);
     b+=line('M'+pt(x1,y1)+'L'+pt(...bend)+'L'+pt(x2,yy)+'h'+(t*9),lit?live:A(i)?ice:'#567681',lit?1.9:1)
     +circle(x1,y1,lit?4:2.4,col)+circle(x2+t*9,yy,2.1,col);
     b+=rect(right?738:20,yy-20,142,40,7,A(i)?'#152f37':'transparent',A(i)?col:'none',1)+txt(tx,yy+5,(right?pad(i)+'  ':'')+tagOf(i)+(right?'':'  '+pad(i)),fitTo(pad(i)+'  '+tagOf(i),16,124),lit?live:A(i)?ice:'#bdd1d6',right?'start':'end',lit?700:500);
     sectors.push([A(i),node(i,b)])
   }
   if(m===0){
     s+=fx('bezel',line('M'+pp(0,249)+'A249 249 0 0 1 '+pp(36,249),teal,3)+glint(...polar(36,249),4));
   }
   if(!isOpen)s+=network();
   if(isOpen)s+=loupe(450,299,n);
   if(m===0){
     let center=circle(450,299,107,'#08131a','#56828b')+circle(450,299,102,grad('blank'),'#274451',1.3)+circle(450,299,92,'none','#426873',1.4,'stroke-dasharray="1 6"');
     const main=trace?word().ask:run?word().job:fn(n).name,under=trace?word().back:run?word().stops(route.length):word().look;
     center+=symbol(n,450,260,A(n)&&!hot(n)?ice:live,1.19)+txt(450,305,main,fitTo(main,21,166),ink,'middle',650);
     center+=txt(450,335,under,fitTo(under,14,150),live);
     center+=fx('echo 450 291',circle(0,0,100,'none',teal,1.8));
     s+=action('center',word().center,center)
   }
   s+=sectors.sort((a,b)=>a[0]-b[0]).map(p=>p[1]).join('');
 }
 if(f===1){
   const levels=[[1,2,3],[4,5,6],[7,8,9],[10,11,12],[14,15,13],[17,16,18]];
   const pos=(z,j)=>[82+181*j,72+z*89+12*j];
   const box=(w,h,d,t,fill,edge)=>line('M0 0l'+pt(w,h)+'v'+t+'l'+pt(-w,-h)+'Z',edge,1,grad('wall'))+
     line('M'+pt(w,h)+'l'+pt(d,-d*.58)+'v'+t+'l'+pt(-d,d*.58)+'Z',edge,1,grad('blank'))+
     line('M0 0l'+pt(d,-d*.58)+'l'+pt(w,h)+'l'+pt(-d,d*.58)+'Z',edge,1,fill);
   for(const [x,y] of [[100,70],[153,31],[599,109],[668,68]]){
     s+=line('M'+pt(x,y)+'v458','#122631',15)+line('M'+pt(x-3,y)+'v458','#67909d',1.4)+line('M'+pt(x+3,y)+'v458','#365562',1.2)
   }
   let lifted='';
   for(let z=0;z<6;z++){
     const [x,y]=pos(z,0);
     if(m===0)s+='<g data-fx="layer '+z+'">';
     s+=move(x-8,y+4,box(555,36,73,28,grad('steel'),'#455f69'));
     s+=line('M'+pt(711,y-6)+'h23v28h-23','#527481',1.5)+txt(758,y+15,'0'+(z+1),15,'#89a7b0','start');
     for(let j=0;j<3;j++){
       const i=levels[z][j], [x,y]=pos(z,j), ox=isOpen&&A(i)?-58:0, oy=isOpen&&A(i)?(z===5?5:22):0;
       const lit=hot(i), col=tone(i);
       loc[i]=[x+102+ox,y-12+oy];
       let b=box(178,12,72,32,activeFill(i),lit?live:'#547480');
       for(let k=0;k<4;k++)b+=line('M'+pt(35+12*k,-6+k)+'l31 -18h37l14 -8',lit?live:'#52717a',1.4);
       b+=line('M0 0l178 12v32l-178 -12Z',lit?live:col,1.35,lit?(trace?'#633f2d':'#164b46'):'#122936');
       if(m<2)b+=symbol(i,18,18,lit?live:'#9bbcc5',.68)+txt(38,24,tagOf(i),fitTo(tagOf(i),15.5,106),lit?ink:'#d0dcde','start',650,'transform="rotate(5 38 24)"')+txt(156,31,pad(i),13,lit?live:dim);
       else b+=circle(10,17,3,col)
       if(m===0&&A(i))b+=fx('scan',glint(0,0,3.3));
       b+=line('M-1 -1l177 12',lit?live:'#8eabb5',1.5);
       if(lit||A(i))b+=line('M6 28l166 11',col,2);
       if(isOpen&&A(i))lifted=node(i,move(x+ox,y+oy,drift('extract '+ox+' '+oy,b)));else s+=node(i,move(x+ox,y+oy,b));
     }
     if(m===0)s+='</g>';
   }
   s+=lifted;if(!isOpen)s+=network();
   if(back||run||trace){
     for(let i=1;i<19;i++){
       const [x,y]=loc[i];
       if(back||run||trace)s+=node(i,rect(x-81,y+17,124,26,5,hot(i)?(trace?'#5f3424':'#143f40'):'#122733',A(i)?tone(i):'none')+txt(x-19,y+36,pad(i)+'  '+tagOf(i),fitTo(pad(i)+'  '+tagOf(i),15,112),hot(i)?live:ink)+(back&&!hot(i)?dot(x,y,'#8db8c4',4):''));
       if(hot(i))s+=node(i,dot(x,y,live,6))
     }
   }
   if(isOpen){
      const [x,y]=loc[n],v=y>305?155:442;
      const dy=levels[5].includes(n)?5:22;
      s+=fx('signal',line('M'+pt(x,y)+'H730V'+v+'H787',teal,2.2,'none','stroke-dasharray="7 6"'))+fx('extract -58 '+dy,dot(x,y,teal))+loupe(781,v,n,true)
   }
 }
 if(f===2){
   loc.push(null,[76,275],[208,275],[348,275],[487,275],[628,275],[789,275],[694,412],[789,110],[333,434],[433,521],[693,529],[191,121],[480,118],[71,59],[105,495],[326,55],[302,165],[624,54]);
   if(!isOpen)s+=network();
   else{
    s+=network();
    const [x,y]=loc[n],xx=x<400?550:208,yy=406;
    s+=rect(0,0,900,600,0,'#09161b','none').replace('rect ','rect opacity="0.7" ')+fx('signal',line('M'+pt(x,y)+'L'+pt(xx,yy),teal,2.2,'none','stroke-dasharray="7 6"'));
       s+=loupe(xx,yy,n); }
   for(let i=1;i<=18;i++){
     if(isOpen&&i!==n){s+=node(i,circle(loc[i][0],loc[i][1],15,'#0e1d23','#526c75')+txt(loc[i][0],loc[i][1]+4,pad(i),11,dim)+txt(loc[i][0],loc[i][1]+29,tagOf(i),fitTo(tagOf(i),11.5,92),dim));continue;}
     const [x,y]=loc[i],lit=hot(i),col=tone(i),r=lit?26:21;
     let b=circle(x,y,r+5,'#0c1720',lit?live:col,lit?1.8:1)+circle(x,y,r,activeFill(i),col,1.5)
         +symbol(i,x,y,lit?live:'#c9dade',lit?1.05:.9);
     let dy=[7,9,10,11,15,17].includes(i)?44:(i<7?48:42);
     b+=rect(x-58,y+dy-16,116,25,6,'#0c171f',A(i)?col:'none')+txt(x,y+dy+2,pad(i)+'  '+tagOf(i),fitTo(pad(i)+'  '+tagOf(i),15,106),lit?live:A(i)?ice:'#ccdade','middle',lit?700:500);
     if((m===0||isOpen)&&A(i))b+=fx('echo '+x+' '+y,circle(0,0,33,'none',live,2.2));
     if(back)b+=circle(x,y,r+9,'none',lit?live:dim,1.8,'stroke-dasharray="4 7"');s+=node(i,b)
   }
 }
 if(m===0&&f===2){
  for(const edge of edges.slice(0,5)){
   const a=loc[edge.a],b=loc[edge.b];
   s+=fx('dot '+(edge.a-1)+' 5 '+[a[0]+30,a[1],b[0]-30,b[1]].join(' '),glint(0,0,5.1));
  }
 }
 if(back||run||trace){
   const stops=back?[chosen.a,chosen.b]:route;
   stops.forEach((stop,i)=>{const [x,y]=loc[stop];
    s+=fx('halo '+i+' '+stops.length+' '+pt(x,y),circle(0,0,f===2?35:10,'none',live,2.7))
   })
 }
 const sheet='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600" font-family="sans-serif" '+(mini?'aria-hidden="true"':'role="group" aria-label="'+texts[tongue].forms[f].split(' / ')[0]+' · '+texts[tongue].scene[m]+' · '+fn(n).name+'"')+'>'+defs+s+'</svg>';
 return skin.light?sheet.replace(/"(#[0-9a-f]{6})"/gi,(_,c)=>'"'+K(c)+'"'):sheet
}


// The LED, the open part and each transmission share the same clock across A, B and C.
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const mod=(a,b=1)=>((a%b)+b)%b;
const pulse=t=>(1-Math.cos(2*Math.PI*t))/2;
const moveBy=(x,y)=>'translate('+x.toFixed(2)+' '+y.toFixed(2)+')';
function motors(root){
 return Array.from(root.querySelectorAll('[data-fx]'),el=>{
   const [kind,...str]=el.dataset.fx.split(' '), a=str.map(Number);
   let last='',brightness='',dash='';
   const transform=t=>{if(last!==t){el.setAttribute('transform',t);last=t}};
   const alpha=t=>{const s=clamp(t).toFixed(2);if(s!==brightness){el.setAttribute('opacity',s);brightness=s}};
   const offset=t=>{const s=t.toFixed(3);if(s!==dash){el.setAttribute('stroke-dashoffset',s);dash=s}};
   switch(kind){
   case 'bezel':return u=>transform('rotate('+(u*360).toFixed(2)+' 450 299)');
   case 'layer':return u=>{const w=pulse(u-a[0]*.095);transform(moveBy(-10*w,(a[0]-2.45)*4.6*w))};
   case 'scan':return u=>{let x=5+166*pulse(u*2);transform(moveBy(x,x*.066+29))};
   case 'echo':return u=>{const p=mod(u*3);transform(moveBy(a[0],a[1])+' scale('+(1+.26*p).toFixed(3)+')');alpha(.92*(1-p))};
   case 'extract':return u=>{const v=1-ease(u/.18)+ease((u-.84)/.16);transform(moveBy(-a[0]*v,-a[1]*v))};
   case 'lens':return u=>{const p=ease(u/.17)-ease((u-.86)/.14);transform('scale('+(0.73+0.27*p).toFixed(3)+')');alpha(.32+.68*p)};
   case 'read':return u=>{const p=clamp((u-.15)/.68)*3;transform(moveBy(0,29*(ease((p-.88)*5)+ease((p-1.88)*5))));alpha(.8*(ease(u/.18)-ease((u-.85)/.15)))};
   case 'signal':return u=>offset(-13*20*u);
   case 'halo':return u=>{
     const p=clamp((u-.045)/.90)*(a[1]-1), w=Math.max(0,1-Math.abs(p-a[0])*1.35);
     transform(moveBy(a[2],a[3])+' scale('+(1+.32*w).toFixed(3)+')');alpha(.07+.90*w)
   };
   case 'dot':return u=>{const p=u*a[1]-a[0];if(p<0||p>1){alpha(0);return}
     transform(moveBy(a[2]+p*(a[4]-a[2]),a[3]+p*(a[5]-a[3])));alpha(.45+.55*Math.sin(Math.PI*p))
   };
   case 'trail':return u=>{const p=clamp((u-.045)/.90)*a[1]-a[0];alpha(p>=0&&p<1?1:0);if(p>=0&&p<=1)offset(.16-p)};
   case 'packet':case 'relay':return u=>{
     const p=kind==='relay'?mod(u*2+(a[2]+a[9])/720):clamp((u-.045)/.90)*a[1]-a[0];
     if(p<0||p>1){alpha(0);return}
     const q=1-p,c=i=>a[i]*q*q*q+3*a[i+2]*q*q*p+3*a[i+4]*q*p*p+a[i+6]*p*p*p;
     transform(moveBy(c(2),c(3)));alpha((kind==='relay' ? .64 : 1)*clamp(Math.min(p,1-p)*13))
   };
   default:return ()=>{}
   }
 })
}
const texts={
 ko:{title:'한 사람의 말이 닿는 곳',supertitle:'첫 화면 전시 · 2단계 / 전시 해석 · 설계',caseName:'합성 사례 · 정정본 수령 확인 / 설계',forms:['A 회전판 / 추천','B 층별 단면','C 업무 노선도'],scene:scenes,desc:['열여덟 기능','직접 수령의 조건','수신과 복구','한 곳의 회신이 없다','인계문과 처음 말'],facts:['요청자　“정정본을 두 곳에 보내고, 두 곳 모두 직접 받았는지 확인해 주세요.”','수신처마다 요청 번호, 받은 판, 맡은 범위가 일치하는지 확인합니다.','직접 회신이 비면 발신한 쪽이 같은 건을 조회합니다. 중복 여부를 모르면 다시 보내지 않습니다.','중개 접수는 두 곳, 직접 회신은 한 곳입니다. 다른 한 곳이 받았는지는 아직 모릅니다.','인계문에는 “두 곳에 정정본을 보내 주세요.”만 남았습니다. 처음 말에 있던 직접 확인 조건이 빠졌습니다.'],foot:'직접 회신 1/2은 합성 설정입니다. 세 그림은 같은 기능 번호와 연결을 씁니다.',pause:'일시정지',play:'재생',fit:'한눈에',reader:'크게 보기',initial:'처음',prev:'이전 장면',next:'다음 장면',zoom:'확대',exit:'도판으로',all:'기능 18개',wire:'연결 보기',open:'안쪽 열기',wireTitle:'이 연결이 끊기면',notes:'근거',selection:'선택',direct:'직접 수령',proof:'기능과 근거',speed:'재생 속도',region:'온두루 움직이는 비교도판',caseTag:'합성 사례',help:'그림을 누르면 크게 열립니다.',why:'전시 해석 · 설계'},
 en:{title:'How far one person’s words reach',supertitle:'Exhibition · Study 02 / Design',caseName:'Synthetic case / Confirming receipt',forms:['Dial','Layered view','Workflow map'],scene:['Overview','Inside','Wiring','Workflow','Trace back'],desc:['18 functions','Direct receipt','Receipt and recovery','One reply is missing','Handoff and request'],facts:['“Send the corrected version to both destinations, and confirm that each received it directly.”','Check that the request number, the version received and the scope accepted match for each recipient.','If there is no direct reply, the sender looks up the same case. If it is not known whether a resend would be a duplicate, nothing is sent again.','Two relay records, one direct reply. Receipt at the second destination is unknown.','Only “Send the corrected version to both destinations.” remained in the handoff note. The condition to confirm direct receipt, stated in the original request, was left out.'],foot:'One direct reply out of two is a synthetic example. All views share the same identifiers.',pause:'Pause',play:'Play',fit:'Fit all',reader:'Full width',initial:'Reset',prev:'Previous',next:'Next',zoom:'Enlarge',exit:'All plates',all:'18 functions',wire:'Wiring',open:'Open',wireTitle:'If this link breaks',notes:'Source',selection:'Selected',direct:'Direct receipt',proof:'Function & source',speed:'Speed',region:'Interactive Onduru plates',caseTag:'Synthetic case',help:'Select a drawing to enlarge it.',why:'Exhibit interpretation · Design'},
 es:{title:'Donde llega la voz de una persona',supertitle:'Exposición · Estudio 02 / Diseño',caseName:'Ejemplo ficticio / Confirmar la recepción',forms:['Disco','Vista por capas','Mapa del trabajo'],scene:['Conjunto','Interior','Conexiones','Flujo','Rastreo'],desc:['18 funciones','Recepción directa','Recepción y recuperación','Falta una respuesta','Traspaso y petición'],facts:['«Envía la versión corregida a ambos destinos y confirma que los dos la han recibido directamente».','Comprueba la petición, la versión y el alcance en cada respuesta.','Si no hay respuesta directa, quien hizo el envío consulta el mismo expediente. Si no se sabe si habría duplicados, no se reenvía.','Dos registros intermedios, una respuesta directa. La otra recepción está sin confirmar.','En el texto del traspaso solo quedó «Envía la versión corregida a ambos destinos». Falta la condición de confirmar directamente la recepción, que sí figuraba en la petición original.'],foot:'Una respuesta de dos es un ejemplo ficticio. Las tres vistas usan las mismas referencias.',pause:'Pausar',play:'Reproducir',fit:'Ver todo',reader:'Ampliar',initial:'Inicio',prev:'Anterior',next:'Siguiente',zoom:'Ampliar',exit:'Láminas',all:'18 funciones',wire:'Conexiones',open:'Abrir',wireTitle:'Si se corta el enlace',notes:'Fuente',selection:'Selección',direct:'Recepción directa',proof:'Función y fuente',speed:'Velocidad',region:'Láminas interactivas de Onduru',caseTag:'Caso ficticio',help:'Pulsa una imagen para ampliarla.',why:'Interpretación de la exposición · Diseño'}
};

const copy={
 ko:{scope:'홀로그램 전시',tip:'빛점을 끌어 시간 이동 · 부품을 위로 당겨 열기',tap:'돌리기 · 두 손가락으로 펼치기',all:'도면 15장',view:'시점 복귀',deck:'한 구조 · 다섯 장면과 세 가지 형태',where:'요청의 흐름에서 위치 선택',open:'펼치기',fold:'모으기',back:'전시로',source:'도면과 근거',lines:'배선 보기',trace:'처음 말까지 되짚기',again:'다시 되짚기',fixed:'정정 기록',flag:'직접 회신 1 / 2',left:'왼쪽으로 회전',right:'오른쪽으로 회전',out:'축소',in:'확대',move:'좌우로 돌리고 두 손가락을 벌려 펼칩니다. 빛점을 좌우로 끌어 시간을 바꿉니다. 부품을 위로 당겨 엽니다. 방향키로 회전하고 흐름을 잡았을 때는 좌우 키로 시간을 바꿉니다. Enter로 도면을 엽니다.',path:'연결 근거',caseTitle:'정정본 수령 확인',pick:'기능 선택',sheet:'세부 도면',more:'선택한 기능 열기',compare:'인계 기록과 대조',gap:'직접 확인 조건이 인계문에서 빠졌습니다.',action:'정정 덧붙이기',append:'정정 기록을 덧붙였습니다. 두 번째 직접 수령은 미확인입니다.',from:'처음 말',to:'인계문',hand:'두 곳에 정정본을 보내 주세요.',phrase:'두 곳 모두 직접 받았는지 확인해 주세요.',check:'직접 확인 조건 복원',temp:'이 화면에서만 기록',reset:'처음',tool:'장면 선택'},
 en:{scope:'Holographic exhibit',tip:'Drag the light point to move through time · Pull a part up to open it',tap:'Drag to turn · Pinch to expand',all:'15 drawings',view:'Reset view',deck:'One structure · five scenes in three forms',where:'Choose a point in the flow of the request',open:'Expand',fold:'Collapse',back:'Exhibit',source:'Drawing & source',lines:'Wiring',trace:'Trace back to the request',again:'Trace again',flag:'Direct replies 1 / 2',left:'Turn left',right:'Turn right',out:'Zoom out',in:'Zoom in',move:'Drag sideways to turn, and spread two fingers to expand. Drag the light point left or right to change the time. Pull a part upward to open it. The arrow keys turn the view; after you grab the flow, left and right change the time. Enter opens the drawing.',path:'Link source',caseTitle:'Confirm receipt of the corrected version',pick:'Select a function',sheet:'Drawing',more:'Open the selected function',compare:'Check the handoff',fixed:'Correction record',gap:'The handoff note left out the condition to confirm direct receipt.',action:'Append the correction',append:'The correction record has been appended. The second direct receipt is still unconfirmed.',from:'Original request',to:'Handoff note',hand:'Send the corrected version to both destinations.',phrase:'Confirm that each received it directly.',check:'Condition to restore',temp:'Recorded on this screen only',reset:'Reset',tool:'Select a scene'},
 es:{scope:'Exposición holográfica',tip:'Arrastra el punto de luz para moverte en el tiempo · Tira de una pieza hacia arriba para abrirla',tap:'Arrastra para girar · Separa dos dedos para ampliar',all:'15 planos',view:'Vista inicial',deck:'Una estructura · cinco escenas en tres formas',where:'Elegir un punto del flujo de la petición',open:'Expandir',fold:'Contraer',back:'Exposición',source:'Plano y fuente',lines:'Conexiones',trace:'Rastrear la petición',again:'Repetir',flag:'Respuestas directas 1 / 2',left:'Girar a la izquierda',right:'Girar a la derecha',out:'Reducir',in:'Ampliar',move:'Arrastra a los lados para girar y separa dos dedos para ampliar. Arrastra el punto de luz a la izquierda o a la derecha para cambiar el momento. Tira de una pieza hacia arriba para abrirla. Las flechas giran la vista; con el flujo sujeto, izquierda y derecha cambian el momento. Intro abre el plano.',path:'Fuente',caseTitle:'Confirmar la recepción de la versión corregida',pick:'Elegir función',sheet:'Plano',more:'Abrir la pieza',compare:'Cotejar el traspaso',fixed:'Registro de corrección',gap:'En el texto del traspaso falta la condición de confirmar directamente la recepción.',action:'Añadir la corrección',append:'Se ha añadido la corrección. La segunda recepción directa sigue sin confirmar.',from:'Petición original',to:'Texto del traspaso',hand:'Envía la versión corregida a ambos destinos.',phrase:'Confirma que los dos la han recibido directamente.',check:'Condición que se restaura',temp:'Solo queda en esta pantalla',reset:'Inicio',tool:'Elegir escena'}
};

const TAU=2*Math.PI,rad=Math.PI/180,{sin,cos,abs,min,max,hypot}=Math;
const range=(x,a,b)=>max(a,min(x,b)),lerp=(a,b,t)=>a+(b-a)*t;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const between=(a,b,u)=>a.map((x,i)=>lerp(x,b[i],u));
const nodes=Array.from({length:18},(_,i)=>i+1);
const levels=[1,2,3,4,5,6,7,8,9,10,11,12,14,15,13,17,16,18];
const layout=[[-358,-30,48],[-220,-37,-32],[-80,-28,-78],[52,-9,-12],[204,-33,50],[340,-20,115],[175,116,164],[336,-175,10],[-107,133,140],[-40,178,290],[313,173,-81],[-240,-187,-227],[82,-210,-273],[-405,-176,-203],[-361,143,176],[-40,-287,-159],[-149,-177,87],[276,-224,-241]];
const beats=[0,6,11,16,21,26,31,36,41,46,52,57,62,68,74,84];
const duration=beats.at(-1);
// 앞뒤 단추로 설 때, 그리고 동작 줄이기에서 보일 때. 그 마디의 글이 말하는 것이 그림에 다 나온 때다.
const rests=[2.4,8.9,13.6,18.8,23.8,29.9,33.5,39.2,43,49.4,55.2,60.2,65.7,71.8,77.8];
// 되짚을 때 물음을 내는 자리: 두 기록이 나란히 선 뒤, 겹쳐서 답이 드러나기 전.
const askAt=72.4;
const story=[
 [1,'처음 말','정정본을 두 곳에 보내고, 두 곳 모두 직접 받았는지 확인해 주세요.'],
 [2,'결정권','두 곳에 보낼 권한과 허락받은 범위를 맞춥니다.'],
 [3,'업무 분담','요청 하나에 두 수신처를 연결합니다.'],
 [4,'첫 결과','보내기로 한 정정본과 작업한 판을 대조합니다.'],
 [5,'출구 점검','보내기 직전, 허용된 판과 목적지를 한 번 더 확인합니다.'],
 [6,'발신','정정본이 두 곳으로 향합니다.'],
 [6,'중개 접수','중개 기록은 두 건입니다. 받은 사람의 답을 기다립니다.'],
 [6,'직접 수령','가에서 요청 번호와 받은 판, 맡은 범위를 알려 왔습니다.'],
 [6,'남은 한 곳','나에서 온 직접 회신은 아직 보이지 않습니다.'],
 [8,'인계 복구','다시 보내기 전에 같은 인계 기록을 조회합니다.'],
 [6,'기록 대조','가의 직접 회신은 한 건. 나의 수령 여부는 미확인입니다.'],
 [7,'반영·인수','받았다는 기록과 실제로 반영했다는 기록을 따로 살핍니다.'],
 [10,'역추적','결과의 판과 위치를 고정하고 그때의 인계문을 엽니다.'],
 [1,'처음 말로','인계문과 처음 요청을 같은 자리에서 대조합니다.'],
 [1,'빠진 조건','인계문에서 직접 확인 조건이 빠졌습니다. 미회신의 원인은 아직 모릅니다.']
];
const translations={
 en:['Send the corrected version to both destinations, and confirm that each received it directly.','The authority to send to both destinations is checked against the permitted scope.','One request is linked to two recipients.','The corrected version to be sent is compared with the version worked on.','Just before sending, the permitted version and destinations are checked once more.','The corrected version heads for both destinations.','There are two relay records. The recipients have yet to reply.','Recipient A has replied with the request number, the version received and the scope accepted.','No direct reply from B can be seen yet.','Before anything is sent again, the same handoff record is looked up.','One direct reply, from A. Whether B received it is unconfirmed.','The record of receipt and the record that the corrected version was actually applied are checked separately.','The version and location of the result are pinned down, and the handoff note from that time is opened.','The handoff note and the original request are compared side by side.','The handoff note left out the condition to confirm direct receipt. Why B has not replied is still unknown.'],
 es:['Envía la versión corregida a ambos destinos y confirma que los dos la han recibido directamente.','Se cotejan la facultad de enviar a ambos destinos y el alcance permitido.','Una sola petición se enlaza con dos destinatarios.','Se cotejan la versión corregida que se va a enviar y la versión con la que se ha trabajado.','Justo antes de enviar se comprueban otra vez la versión y los destinos permitidos.','La versión corregida sale hacia ambos destinos.','Hay dos registros intermedios. Se espera la respuesta de los destinatarios.','El destinatario A ha comunicado el número de petición, la versión recibida y el alcance que asume.','Aún no consta respuesta directa de B.','Antes de reenviar se consulta el mismo registro de traspaso.','Una respuesta directa, la de A. La recepción por parte de B sigue sin confirmar.','El registro de recepción y el de aplicación efectiva se revisan por separado.','Se fijan la versión y la ubicación del resultado y se abre el texto del traspaso de entonces.','El texto del traspaso y la petición original se cotejan uno junto al otro.','En el texto del traspaso falta la condición de confirmar directamente la recepción. Aún no se sabe por qué B no ha respondido.']
};
// 정상 경로에서만 달라지는 마디: [이름, 짧은 이름, 글]. 나머지 마디는 두 경로가 같다.
const other={
 7:{node:6,ko:['직접 수령','직접 수령','가와 나가 저마다 요청 번호와 받은 판, 맡은 범위를 알려 왔습니다.'],en:['Direct receipt','Receipt','A and B have each replied with the request number, the version received and the scope accepted.'],es:['Recepción directa','Recepción','A y B han comunicado cada uno el número de petición, la versión recibida y el alcance que asumen.']},
 8:{node:6,ko:['두 곳 모두','두 곳 모두','직접 회신이 두 곳에서 모였습니다. 같은 곳의 답은 한 번만 셉니다.'],en:['Both destinations','Both','Direct replies have come in from both. Each place is counted only once.'],es:['Ambos destinos','Ambos','Han llegado respuestas directas de los dos. Cada destino se cuenta una sola vez.']},
 9:{node:7,ko:['반영·인수','반영·인수','받았다는 기록과 실제로 반영했다는 기록을 따로 살핍니다.'],en:['Incorporation and acceptance','Accept','The record of receipt and the record that the corrected version was actually applied are checked separately.'],es:['Aplicación y aceptación','Aceptación','El registro de recepción y el de aplicación efectiva se revisan por separado.']},
 10:{node:7,ko:['인수 판단','인수 판단','인수는 사람이 정합니다. 그 결정을 기다립니다.'],en:['Acceptance decision','Decision','A person decides on acceptance. The exhibit waits for that decision.'],es:['Decisión de aceptar','Decisión','La aceptación la decide una persona. Se espera esa decisión.']},
 11:{node:7,ko:['반영 근거','반영 근거','인수한 뒤에도 실제로 쓰인 자리는 작업표에서 따로 찾습니다.'],en:['Evidence of incorporation','Evidence','Even after acceptance, the worksheets are checked separately for where the corrected version was actually used.'],es:['Constancia de aplicación','Aplicación','Incluso después de aceptar, se busca en las hojas de trabajo dónde se usó de verdad.']},
 14:{node:1,ko:['지켜진 조건','지켜진 조건','처음 말의 조건이 인계문에도 그대로 남아 있습니다.'],en:['Condition kept','Kept','The condition in the original request is still there in the handoff note.'],es:['Condición conservada','Conservada','La condición de la petición original sigue en el texto del traspaso.']}
};
const swap=i=>track?other[i]:null;
const segment=t=>max(0,beats.findLastIndex((x,i)=>i<15&&t>=x));
const linesFor=(i,lang='ko')=>swap(i)?.[lang][2]||translations[lang]?.[i]||story[i][2];
// 마디마다 [이름, 시간 띠의 숫자 밑에 들어가는 짧은 이름]
// 묻기 전(mind.quiet)에는 마지막 마디의 글도 답을 말하지 않는다
const spoken=(i,mind)=>mind?.quiet&&i===14&&!track?word().probe:linesFor(i,tongue);
const stop=i=>swap(i)?.[tongue]||abroad[tongue]?.story[i]||[story[i][1],story[i][1]];
const ramp=(t,a,b)=>ease((t-a)/(b-a));
const windowAt=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
const trunk=[[1,2,4.7,8.2],[2,3,9.2,12.5],[3,4,14.7,17.7],[4,5,19.6,22.9],[5,6,24.7,28.7]],homeward=[[7,10,60.7,64.8,'evidence'],[10,1,66.1,72.8,'evidence']];
const routes=[[...trunk,[6,8,45.3,48.5,'lookup'],[8,6,50.7,54.5,'camera'],[6,7,55.8,59.4,'evidence'],...homeward],[...trunk,[6,7,45.3,48.5,'evidence'],...homeward]];
let legs=routes[0];
const linkOf=(a,b)=>edges.find(e=>e.a===a&&e.b===b);
// A continuous orbit. Each key controls the eye, lens distance, and the
// fraction of the camera target pulled towards the travelling signal.
const shots=[
 [0,-26,34,1280,.14],[3.6,-7,20,795,.65],[7.9,35,13,413,.965],[12,58,33,1010,.64],
 [17,23,16,897,.5],[22,-34,9,582,.84],[26,-18,37,1100,.44],[30,6,26,787,.78],
 [36,17,9,556,.94],[40,28,13,812,.88],[44,13,30,433,.966],[49,-19,20,989,.73],
 [54,-31,35,964,.8],[59,-14,16,502,.91],[63,12,16,819,.76],[67,25,39,1055,.59],
 [71,14,38,1130,.62],[74,-8,18,927,.58],[79,-20,13,861,.57],[84,-26,34,1280,.14]
];
function shotAt(t){
 const i=range(shots.findLastIndex(k=>k[0]<=t),0,shots.length-2);
 const a=shots[i],b=shots[i+1],p=shots[max(0,i-1)],q=shots[min(i+2,shots.length-1)];
 const dt=b[0]-a[0],u=clamp((t-a[0])/dt);
 return a.slice(1).map((x,k)=>{
  const j=k+1,va=i===0?0:(b[j]-p[j])*dt/(b[0]-p[0]),vb=i===shots.length-2?0:(q[j]-a[j])*dt/(q[0]-a[0]);
  return lerp(x,b[j],ease(u))+u*(1-u)*((1-u)*va-u*vb)
 })
}
function worldAt(t,manual={}){
 const k=segment(t),rise=windowAt(t,9.2,16.2,21.4,27.6),net=windowAt(t,21.4,27.6,66.6,73.9);
 const spread=manual.spread||0,open=manual.open||0,id=manual.id||0;
 const pos=[null],orientation=[0],R=355+spread*38,[yaw,pitch,distance,follow]=shotAt(t),facing=(yaw+(manual.yaw||0))*rad;
 for(const n of nodes){
  const a=(n-1)*TAU/18,b=levels.indexOf(n),l=Math.floor(b/3),c=b%3-1;
  const radius=R+13*sin((n-1)*TAU/6);
  const ring=[radius*sin(a),-28*cos(a*3),radius*cos(a)];
  const layer=[c*(196+spread*25), (l-2.5)*(88+spread*13), 74*cos(c*1.3)+l*20-113];
  const chart=layout[n-1];
  const p=ring.map((v,i)=>v*(1-rise-net)+layer[i]*rise+chart[i]*net);
  p[1]+=6*sin(n*1.09+TAU*t/12)-spread*18*cos(n*2);
  if(n===id)p[1]-=108*open;
  if(n===manual.depart)p[1]-=108*(1-manual.arrival);
  pos.push(p);orientation.push(facing+.15*sin(n*2.4+1))
 }
 const path=(a,b,u)=>{
   const A=pos[a],B=pos[b],bend=sin(Math.PI*u);
   const p=between(A,B,u);
   p[1]-=29+bend*(a===10?64:22+abs(a-b)*2.6);
   p[0]+=bend*((a===8&&b===6)?49:(a===6&&b===8)?-49:0);
   p[2]+=bend*(net*44+38*rise+19);
   return p
 };
 const index=legs.findLastIndex(l=>t>=l[2]);
 const [a,b,start,end,mode]=index<0?[1,1,0,1]:legs[index];
 const u=ramp(t,start,end),point=index<0?add(pos[1],[0,-29,0]):path(a,b,u);
 const focus=u>.5?b:a;
 const aim=between([0,-25,0],point,follow);
 if(id)for(let j=0;j<3;j++)aim[j]=lerp(aim[j],pos[id][j]-(j===1?59:0),open);
 if(manual.depart){
  const prev=pos[manual.depart];
  for(let j=0;j<3;j++)aim[j]=lerp(prev[j]-(j===1?59:0),aim[j],manual.arrival);
 }
 return {t,k,pos,orientation,point,focus:id||focus,mode,u,index,path,a,b,aim,rise,net,yaw:yaw+(manual.yaw||0),pitch:range(pitch+(manual.pitch||0),-46,79),distance:lerp(distance,656,open)/lerp(manual.zoom||1,range(manual.zoom||1,.8,1.27),open),spread,open,id,attention:track?0:windowAt(t,39.7,42,54.4,57),reverse:ramp(t,51,56)*(1-ramp(t,79,83.8))}
}
function lens(s,w,h,sag=0){
 const a=s.yaw*rad,b=s.pitch*rad,C=cos(a),S=sin(a),V=sin(b),B=cos(b);
 const f=min(w*1.04,h*1.22),cy=h*(w<h ? .455+.126*s.open:.475)+sag,cx=w*(w<630&&h<470?.5+.23*s.open:.5);
 return v=>{
  const x=v[0]-s.aim[0],y=v[1]-s.aim[1],z=v[2]-s.aim[2];
  const u=x*C-z*S,l=x*S+z*C;
  const d=s.distance-l*B+y*V,scale=f/max(75,d);
  return [cx+u*scale,cy+(l*V+y*B)*scale,d,scale]
 }
}

// Each stop belongs to one event. Project the time axis on a monotone arc
// to separate coincident events (in particular the repeated visits to 06).
const spatial=[0,1].map(way=>story.map(([node,label],i)=>({
 node:way&&other[i]?.node||node,label,start:beats[i],end:beats[i+1],tone:i<8?'#ffc372':i<10&&!way?'#ff9059':'#72ffe0'
})));
let spatialStory=spatial[0];
function setTrack(n){track=n?1:0;legs=routes[track];spatialStory=spatial[track]}
// 전시가 그 시각까지 지나온 연결
const filmPath=t=>new Set(legs.filter(l=>l[4]!=='camera'&&t>=l[2]).map(l=>linkOf(l[0],l[1])?.id));
const slim=(w,h)=>w*.872*5/duration<=40&&h>520;
function timeArc(w,h,t){
 const u=clamp(t/duration),a=(u-.5)*2;
 const x=w*(.064+.872*u);
 const y=max(81,min(h*.3,slim(w,h)?148:w<565?111:144))+(1-a*a)*min(h*.101,w*.065);
 return [x,y]
}
// 띠와 그 밑의 글이 지금의 빛점을 덮을 때만, 덮인 만큼 뒤의 공간을 내린다
function clearOf(s,w,h,t,manual){
 const ribbon=(1-(manual.open||0))*(manual.grab?1:manual.ribbon??naturalBelt(t));
 if(ribbon<.01)return 0;
 const q=lens(s,w,h)(s.point),line=timeArc(w,h,arcTime(range(q[0],w*.064,w*.936),w))[1];
 return range(line+68*range(min(w/1050,h/640),.74,1.6)-q[1],0,h*(h<330?.08:.2))*ribbon
}
function arcTime(x,w){return clamp((x/w-.064)/.872)*duration}
const alignment=t=>ramp(t,73.5,76.4)*(1-ramp(t,83,83.4));
const naturalBelt=t=>max(1-ramp(t,3.8,5.8),windowAt(t,46.2,47.5,49.9,51.5),ramp(t,82.2,84));
const gates=(t,manual)=>({
 unfold:manual.open||0,
 ribbon:manual.ribbon??naturalBelt(t),
 match:manual.match??alignment(t),
 compare:windowAt(t,64.1,65.2,80.5,82.6)
});


const cold='#62d9ff',mint='#72ffe0',pale='#d9faff',amber='#ffc372',fire='#ff9059';
const vec=(a,r,y=0)=>[sin(a)*r,y,cos(a)*r];
const lerp2=(p,q,u)=>[lerp(p[0],q[0],u),lerp(p[1],q[1],u)];
const bend=(a,b,c,d,u)=>{const v=1-u;return [0,1].map(i=>v*v*v*a[i]+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i])};
const widths=new Map();
// 그림판의 글꼴. 전시를 세울 때 사이트의 --label을 읽어 넣는다. 스페인어의 강세 글자만 다른 글꼴로 바뀌던 것이 함께 풀린다.
let lettering='sans-serif';
const arc=(count,point)=>Array.from({length:count+1},(_,i)=>point(i/count));
const gap=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
function seeded(count){
 let seed=205;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 return Array.from({length:count},()=>[random(),random(),random(),random()])
}
const seeds=seeded(950),icons=[];
// Repeated visits to one component have different evidence, hence distinct marks.
const eventShapes={
 5:'M-13 0H-5L3-9H11M6-13L11-9L6-5M-5 0L3 9H11M6 5L11 9L6 13',
 6:'M-12-11H12V-2H-12ZM-12 2H12V11H-12ZM-7-6H-2M-7 7H-2',
 8:'M-9-6A10 10 0 1 1-10 5M-3-4Q-3-9 2-7Q7-4 1 0V3M1 6V7',
 10:'M-11-10H-2V11H-11ZM2-10H11V11H2ZM-9 0L-7 3L-4-3M6-4V1M6 5V6',
 13:'M-12-12H5V-5M-12-12V6H-6M-6-6H12V12H-6ZM-2-1H8M-2 4H6',
 14:'M-12-11H12V10H-12ZM-7-5H7M-7 4H-5M-2 4H0M3 4H6'
};
const stampIcons=[];
const joined=()=>tongue==='ko'?copy.ko.phrase:tongue==='es'?'y confirma que los dos la han recibido directamente.':'and confirm that each received it directly.';
function eventIcon(j){
 if(typeof Path2D==='undefined')return null;
 const key=j+(swap(j)?20:0);
 return stampIcons[key]||(stampIcons[key]=new Path2D(!swap(j)&&eventShapes[j]||glyph[spatialStory[j].node]))
}
// mind.quiet: 되짚는 중이고 아직 답하지 않음 · mind.known: 빠진 조건을 이미 짚었음
function drawFilm(c,w,h,t,manual={},mind={},captions=true){
 const s=worldAt(t,manual),P=lens(s,w,h,clearOf(s,w,h,t,manual)),{pos,point,focus,reverse,k,attention,rise,net}=s,{light}=skin,say=word();
 const short=w<h*1.05,unit=range(min(w/1260,h/740),.66,1.6),size=range(min(w/1200,h/665),.82,1.6);
 const {unfold,ribbon,match,compare:timedCompare}=gates(t,manual);
 const belt=(1-unfold)*(manual.grab?1:ribbon);
 const compare=timedCompare*(1-unfold);
 const accent=!track&&t>=40&&t<53?fire:t>=(track?38:53)&&t<76?mint:amber;
 const opacity=v=>range(v,0,1), visible=(p,r=100)=>p[2]>82&&p[0]>-r&&p[0]<w+r&&p[1]>-r&&p[1]<h+r;
 const projection=pos.map(p=>p&&P(p)),canvasTargets=[],wires=[],tiles=[];
 function line(v,col,alpha=1,width=1,closed=false,fill=null,dash=null){
   if(alpha<=0||v.length<2)return;
   c.globalAlpha=opacity(alpha);c.beginPath();let on=false;
   for(const p of v){
    if(p.length>2&&p[2]<72){on=false;continue}
    if(on)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);on=true
   }
   if(closed)c.closePath();if(fill){c.fillStyle=K(fill);c.fill()}
   if(width>0){c.strokeStyle=K(col);c.lineWidth=width;if(dash)c.setLineDash(dash);c.stroke();if(dash)c.setLineDash([])}
 }
 function dot(p,r,color,alpha=1){
  if(alpha<=0||r<=0)return;
  c.globalAlpha=opacity(alpha);c.fillStyle=K(color);c.beginPath();c.arc(p[0],p[1],r,0,TAU);c.fill()
 }
 function textAt(str,x,y,sz,col=pale,alpha=1,align='left',weight=400,font=lettering){
   sz=Math.round(sz*2)/2; // 글자 크기를 잘게 끊어, 시점이 움직일 때마다 글자 모양을 새로 만들지 않게 한다
   c.globalAlpha=opacity(alpha);c.fillStyle=K(col);c.font=(weight>=550?'600':'400')+' '+sz+'px '+font;
   c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
 }
 // 주어진 폭에 한 줄로 들어가는 글자 크기
 function fitted(str,most,room,weight=400){
   const face=weight>=550?'bold':'normal',key=face+str;let one=widths.get(key);
   if(one===undefined){c.font=(face==='bold'?'600':'400')+' 100px '+lettering;one=c.measureText(str).width/100||1;widths.set(key,one)}
   return min(most,room/one)
 }
 function aura(x,y,rx,ry,color,amount){
   if(light)amount*=.5;color=K(color);
   if(amount<.001||rx<.2||ry<.2)return;
   c.save();c.translate(x,y);c.scale(rx,ry);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,color);g.addColorStop(.27,color+'83');g.addColorStop(.6,color+'23');g.addColorStop(1,color+'00');
   c.fillStyle=g;c.globalAlpha=opacity(amount);c.fillRect(-1,-1,2,2);c.restore()
 }
 function spark(p,r,col,alpha=1,flare=0){
   if(alpha<.01)return;
   if(light){ // 종이에서는 빛이 번지는 대신 잉크 한 점과 가는 테
    aura(p[0],p[1],r*4.2,r*4.2,col,.34*alpha);
    dot(p,r*.74,col,alpha);line(arc(18,q=>[p[0]+r*1.5*cos(q*TAU),p[1]+r*1.5*sin(q*TAU)]),col,.5*alpha,.9);return
   }
   c.globalCompositeOperation='lighter';
   aura(p[0],p[1],r*9,r*9,col,.48*alpha);
   aura(p[0],p[1],r*3.1,r*3.1,col,.98*alpha);
   if(flare>0){
    aura(p[0],p[1],r*flare,r*.47,col,.93*alpha);
    aura(p[0],p[1],r*flare*.58,r*.14,'#ffffff',alpha)
   }
   dot(p,r*.83,'#fffff1',alpha);c.globalCompositeOperation='source-over'
 }
 function orbit(r,y,a=0,length=TAU,count=92){return arc(count,q=>P(vec(a+length*q,r,y)))}
 function cable(pts,col,a=1,width=1,dashes=false){
  const d=dashes?[5*unit,5*unit]:null;
  if(!d)line(pts,col,(light?.05:.075)*a,width*(light?5:8));line(pts,col,(light?.12:.19)*a,width*3,false,null,d);
  line(pts,col,(light?.86:.98)*a,width,false,null,d)
 }
 c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=1;
 const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,wash(1));if(!light){bg.addColorStop(.46,'#082235');bg.addColorStop(.74,'#04131f')}bg.addColorStop(1,wash(1));
 c.fillStyle=bg;c.fillRect(0,0,w,h);
 const sun=P([0,-115,0]),hub=P([0,8,0]);
 aura(sun[0],sun[1],w*.64,h*.7,'#127092',.48);
 aura(w*.04,h*.5,w*.5,h*.67,'#145680',.29);
 aura(w*.95,h*.46,w*.42,h*.46,'#107b84',.17);
 const hush=light?.62:.82;
 // Distant rings and a slow-moving veil of airborne particles.
 const turn=t*TAU/duration;
 for(let i=0;i<85;i++){
   const [x,y,z,f]=seeds[i],sx=w*mod(x+.023*sin(turn*2+z*19)-s.yaw*.0013);
   const bh=(.13+y*.56)*h,by=h*(.58+.27*z);
   const g=c.createLinearGradient(0,by-bh,0,by);
   g.addColorStop(0,K('#4ba7d500'));g.addColorStop(.69,K('#59c7f9'));g.addColorStop(1,K('#3688ba00'));
   c.globalAlpha=(.014+.055*f)*(light?.8:1);c.fillStyle=g;c.fillRect(sx,by-bh,(.8+f*f*9)*unit,bh);
   if(i%5===0)for(let j=0;j<11;j++){
     c.globalAlpha=(.07+z*.17)*(1-j/13)*(light?.6:1);c.fillStyle=K(i%3?cold:amber);
     c.fillRect(sx,by-bh*.49+j*3.6,(1+sin(j*15+x*6))*(.6+z*2),.8)
   }
 }
 for(let j=0;j<seeds.length;j++){
   const [x,y,z,d]=seeds[j],p=P([(x-.5)*3200,(y-.48)*1320-65*sin(d*20+turn*2),(z-.6)*1820]);
   if(!visible(p,30))continue;
   if(j%47===0)aura(p[0],p[1],14*p[3],14*p[3],j%3?cold:amber,.12);
   else dot(p,min(2.2,max(.36,p[3]*d*1.28)),j%20?cold:amber,.15+.34*d)
 }
 // The projection bed remains in the same place for the full journey.
 const floor=309;
 for(let i=-17;i<=17;i++){
   const a=i*74;
   line([P([a,floor,-1200]),P([a,floor,460]),P([a,floor,840])],cold,.075,.7);
   line([P([-1250,floor,a]),P([1250,floor,a])],cold,.07,.7)
 }
 for(const r of [110,154,160,197,290,337,425,458,462,530,750]){
   const angle=turn*(r%2?1:-1);
   line(orbit(r,floor,angle),cold,(r===160 ? .46:.19)*hush,r===160?1.6:.73);
   line(orbit(r,floor,angle+r,1.29,25),r%2?mint:cold,.5*hush,1)
 }
 for(let i=0;i<156;i++){
   const a=i*TAU/156+turn;
   line([P(vec(a,469,floor)),P(vec(a,469+(i%13?5:23),floor))],cold,i%13 ? .3:.66,1)
 }
 const emitter=P([0,300,0]);
 if(visible(emitter,350)){
   const radius=emitter[3]*270;
   aura(emitter[0],emitter[1],radius,radius*.32,'#04bada',.67);
   spark(emitter,3*unit,cold,1,47);
   for(let i=0;i<34;i++){
    const a=turn*2+i*TAU/34;
    line([P(vec(a,121,299)),P(vec(a*.76,188,-138))],cold,.045+.05*sin(a*4),.8)
   }
 }
 const coreAlpha=1-.69*net-.46*rise;
 if(visible(hub,450)){
   const R=113*hub[3];aura(hub[0],hub[1],R*2.65,R*2.3,'#088ed0',.63*coreAlpha);
   aura(hub[0],hub[1],R*1.38,R*1.3,'#042e47',coreAlpha);
   for(let j=0;j<14;j++){
     const a=j*TAU/14+turn*2;
     line(arc(38,u=>P(vec(a+.35*sin(u*TAU),cos((u-.5)*Math.PI)*109,(u-.5)*215))),cold,.24*coreAlpha,.7)
   }
   for(let i=0;i<9;i++){
     const y=(i-4)*22;
     line(orbit(Math.sqrt(11500-y*y),y),cold,.21*coreAlpha,.72)
   }
   for(let i=0;i<702;i++){
    const [x,y,z,d]=seeds[i],a=x*TAU+turn*2;
    const p=P(vec(a,107*cos((y-.5)*Math.PI)*(1+.055*sin(a*5+y*12)),103*sin((y-.5)*Math.PI)));
    dot(p,(.46+d*.98)*unit,i%13?cold:mint,(.17+z*.76)*coreAlpha)
   }
   // Three filaments cross the globe at different inclinations.
   for(let j=0;j<3;j++){
    const f=u=>P([sin(u)*144,cos(u)*104*sin(j*2.4+turn),cos(u)*120*cos(j*2.4+turn)]);
    const a=turn*(4+j)+j;
    line(arc(72,q=>f(a+q*TAU)),cold,.52*coreAlpha,1.1);
    cable(arc(22,q=>f(a-.77+q*.77)),mint,.71*coreAlpha,1.15);
    spark(f(a),2.1*unit,mint,coreAlpha,9)
   }
   spark(P([0,0,0]),4*unit,cold,.86*coreAlpha,17)
 }
 const shell=1-.83*net-.68*rise;
 for(let j=0;j<8;j++){
  const r=[174,223,251,277,431,443,447,572][j]+s.spread*27;
  const y=[-99,43,-114,56,-4,20,20,-117][j];
  const a=turn*(j%2?2:-1)+j*.92;
  line(orbit(r,y,a),cold,(.2+j%3*.06)*shell*hush,.8);
  if(j%3)cable(orbit(r,y,a,1.1,19),j%2?cold:mint,.44*shell*hush,1.05)
 }
 if(shell>.28)for(let j=0;j<180;j++){
   const a=TAU*j/180+turn;
   line([P(vec(a,433+s.spread*27,-4)),P(vec(a,433+s.spread*27+(j%10?6:19),-4))],j%10?cold:pale,.56*shell,j%10 ? .82:1.35)
 }
 if(rise>.015){
   for(let j=0;j<6;j++){
     const y=(j-2.5)*88+28;
     const plate=[[-309,y,-164],[309,y,-164],[309,y,201],[-309,y,201]].map(P);
     line(plate,'#46b8e0',rise*.51,1,true,'#0c496433');
     for(let k=0;k<4;k++)line([plate[k],P([k===1||k===2?309:-309,283,k<2?-164:201])],cold,.093*rise)
   }
 }
 for(const e of edges){
   const route=arc(28,u=>P(s.path(e.a,e.b,u)));
   // 이번 건이 지난 연결은 밝게, 이어져 있을 뿐인 연결은 옅은 점선으로 가른다
   const hot=manual.wire===e.id||s.id&&(s.id===e.a||s.id===e.b),been=mind.passed?.has(e.id),trail=been&&mind.trail;
   const strong=hot&&(!mind.passed||been||manual.wire===e.id),lit=strong?.83:trail?.74:hot?.36:(.07+.1*net)*(1-.64*unfold)*hush;
   if(trail)line(route,mint,.13,5);
   line(route,strong||trail?mint:cold,lit,strong?1.75:trail?1.6:hot?1.05:.86,false,null,hot&&!strong?[2,6]:e.type==='기록 대조'?[4,5]:null);
   wires.push({id:e.id,route});
 }


 // 받는 두 곳. 상자를 그리기 전에 자리를 정해, 그 자리에 놓인 상자를 옅게 한다.
 const fork=windowAt(t,27.6,30,44.6,46.2)*(1-unfold);
 const splitY=lerp(h*(short?.27:mind.bare?.25:.31),min(h*.47,timeArc(w,h,42)[1]+max(88,h*.136)),belt);
 const ends=[[w*(short?.21:.26),splitY],[w*(short?.79:.77),splitY]],ringR=(short?29:h<330?28:40)*unit;
 // 지나온 길은 상자보다 먼저 그려 상자 뒤로 지나가게 한다. 선이 그림과 숫자 위를 덮지 않는다.
 const samples=(leg,x,y,count=30)=>arc(count,v=>P(s.path(leg[0],leg[1],lerp(x,y,v))));
 const legTone=leg=>leg[4]==='evidence'?mint:leg[4]==='lookup'?fire:amber;
 for(let j=0;j<=s.index;j++){
   const leg=legs[j];if(leg[4]==='camera')continue;
   const last=leg[3],weight=(1-ramp(t,last+6,last+17))*(leg[4]==='lookup'?1-ramp(t,50,54):1);
   if(weight>.005)cable(samples(leg,0,j===s.index?s.u:1),legTone(leg),.78*weight,1.7*unit,leg[4]==='evidence')
 }

 // 봉투 위에서 한 줄기로 올라가 두 갈래로 갈라지고, 두 원의 안쪽 옆에 닿는다. 아직 모르는 곳은 점선이다.
 const top6=P(add(pos[6],[0,-33,0])),stalk=[top6[0],top6[1]-17.2*range(min(projection[6][3]*.91,1.56)*unit,.43,1.94)-3];
 const sent=ramp(t,28,31),branch=(q,j)=>{const to=[q[0]+(j?-1:1)*(ringR+6),q[1]];return u=>bend(stalk,[stalk[0],lerp(stalk[1],to[1],.94)],[lerp(stalk[0],to[0],.34),to[1]],to,u)};
 const endTone=j=>j&&!track&&attention>.2?fire:(track||!j)&&t>(j?37.4:36)?mint:cold;
 // 수신처마다 네 칸: 전송 응답 · 중개 접수 · 직접 수령 · 반영. 앞의 칸이 뒤의 빈칸을 채우지 않는다. 값은 회신과 기록에서 온다.
 const table=fork>0&&mind.four&&t>=30.2?ends.map((q,j)=>{
  const f=short?range(w/31,11.5,14):range(13.4*size,12,20),line=f*1.66,edge=f*.82,most=min(w*(short||w<520?.44:.31),f*19);
  const rows=mind.four(j,t).map(([name,state])=>{
   const plain=(state==='ok'?'✓':state==='open'?'?':'–')+'  '+name,full=plain+'  ·  '+say.open3;if(state!=='open')return [plain,state];
   fitted(full,1,99,600);return [widths.get('bold'+full)*f+edge*2>most?plain:full,state]
  });
  const last=rows.findLastIndex(r=>r[1]!=='wait'),wide=min(most,max(f*8.6,...rows.map(([x],i)=>{fitted(x,1,99,i===last?600:400);return widths.get((i===last?'bold':'normal')+x)*f+edge*2})));
  const tall=line*4+edge*.9,x=range(q[0]-wide/2,5,w-5-wide),y=q[1]+ringR+11*size;
  return {rows,f,line,edge,last,wide,tall,x,y}
 }):null;

 const lanes=fork>0?ends.map((q,j)=>arc(16,branch(q,j))).flat():[];

 // 자막의 줄과 자리. 뒤의 그림을 어디서부터 옅게 할지도 여기서 정한다
 const caption=(()=>{
  const str=mind.cap?.text||spoken(k,mind),f=short?range(w/24,14,21):range(min(w/59,h/33),14,28),a=short?max(13,w*.051):w*.062,strings=[];
  if(!short&&k===0&&tongue==='ko'&&!mind.cap)strings.push('“정정본을 두 곳에 보내고,','두 곳 모두 직접 받았는지 확인해 주세요.”');
  else{
    let current='';c.font='400 '+f+'px '+lettering;
    for(const word of str.split(' ')){if(current&&c.measureText(current+' '+word).width>w-2*a){strings.push(current);current=''}current+=current?' '+word:word}
    strings.push(current)
  }
  const by=h-(w<=610?118:short?99:range(h*.115,78,119));
  c.font='400 '+f+'px '+lettering;
  return {f,a,strings,start:by-(strings.length-1)*f*1.32,edge:a+max(...strings.map(x=>c.measureText(x).width))}
 })(),brink=captions?range((caption.start-caption.f*2.3)/h,.5,.82):.93;

 // Records stay attached to the moving subject while the eye changes sides.
 const badgeId=s.id||s.focus;
 const badge=projection[badgeId];
 const explain=fn(badgeId);
 const displayFields=h<330&&!s.id?0:s.id?1:max(windowAt(t,16,17.2,20.9,21.7),windowAt(t,57,58.2,61.8,62.7));

 const gone=v=>1-min(1,v*2.4),labelAlpha=(mind.bare?0:1)*(1-windowAt(t,44.2,44.7,46.9,47.6))*(1-ramp(t,79,79.4))*gone(fork)*gone(compare)*(1-unfold)*gone(belt)*range((badge[2]-60)/220,0,1);
 const plate=labelAlpha>.03&&visible(badge,100)?(()=>{
   const side=windowAt(t,13.7,17.5,44.8,47.7);
   const factor=short?range(w/500,.72,1):size;
   const W=(199+26*displayFields)*factor,H=(87+71*displayFields)*factor;
   const x=short?(w-W)*.5:lerp(w*.083,w*.917-W,side);
   const y=short?max(h>420?94:44,h*.119):max(39,h*(.247-.115*sin(side*Math.PI)+.018*sin(turn*6)));
   const tip=[x+W*(1-side),y+H*.64],origin=[badge[0],badge[1]-23*unit];
   const end=short?[x+.5*W,y+H]:tip;
   const p=[origin,[lerp(origin[0],end[0],.34),end[1]],end];
   return {x,y,W,H,factor,end,way:p}
 })():null;
 // 두 기록이 설 자리
 const duo=compare>.005?(()=>{
   const seen=manual.match!=null?1:ramp(t,68,70.7),compact=w<h*1.07||w<670;
   const fs=compact?range(w/26,12,19):range(min(h/32,w/58),11,27);
   const low=compact&&h<430; // 낮은 화면에서는 두 판이 위아래를 나눠 쓴다
   const W=min(w*(compact?.88:.421),fs*23.8),H=min(fs*5.62,h*(low?.37:compact?.166:.25));
   const wide=min(w*.91,fs*29),far=compact?h*(low?.205:.119):w*.253;
   const fy=low?h*.5:compact?lerp(max(h*.392,min(209,h*.424)),h*.475,belt):lerp(max(122,h*.398),h*.527,belt);
   const offset=(1-match)*far;
   const mid=[w/2,fy];
   const at=first=>{
    const sign=first?-1:1,p=projection[first?1:10],center=[mid[0]+(compact?0:sign*offset),mid[1]+sign*(compact?offset:(1-match)*h*.042)];
    return {p,center,pr:lerp2([range(p[0],0,w),range(p[1],0,h)],center,first?seen*compare:1)}
   };
   return {seen,compact,fs,W,H,wide,far,offset,mid,at}
 })():null;
 // 설명판과 두 기록에서 나온 선은 상자보다 먼저 그린다. 다른 상자의 숫자와 이름을 긋지 않는다.
 if(plate)line(plate.way,accent,.72*labelAlpha,1.25);
 if(duo)for(const first of [false,true]){
   const {p,pr}=duo.at(first),down=p[1]>pr[1]?1:-1,edge=pr[1]+down*duo.H/2;
   line([[p[0],p[1]],[pr[0],edge+down*15],[pr[0],edge]],first?mint:amber,.65*compare*(first?duo.seen:1)*(1-ramp(match,.12,.36)),1.15)
 }

 // Each station is an extruded glass assembly. Back faces and etching
 // are rendered in world depth order, including while the layers open.
 const sorted=nodes.slice().sort((a,b)=>projection[b][2]-projection[a][2]);
 for(const n of sorted){
   const p=projection[n],a=s.orientation[n];
   if(!visible(p,235))continue;
   const active=n===focus,nearby=(n===s.a||n===s.b)&&!s.id;
   // Attenuate just the foreground pieces that obstruct the current focus.
   const destination=projection[focus],cover=(!active&&p[2]<destination[2])?
     1-ramp(gap(p,destination),26,(p[3]+destination[3])*67+43):0;
   const veil=fork>0&&n!==6?max(...ends.map(q=>1-ramp(hypot((p[0]-q[0])/1.35,p[1]-q[1]-ringR*.35),ringR*1.2,ringR*2.6)),...(table||[]).map(b=>1-ramp(hypot(max(0,abs(p[0]-b.x-b.wide/2)-b.wide/2),max(0,abs(p[1]-b.y-b.tall/2)-b.tall/2)),6,34+30*p[3])))*fork:0;
   // 두 곳으로 가는 선이 지나는 자리의 상자도 옅게 한다
   const lane=lanes.length&&n!==6?1-ramp(min(...lanes.map(q=>hypot((p[0]-q[0])/1.2,p[1]-q[1])))/(54*p[3]),.45,1.15):0;
   const alpha=(1-.74*lane*fork)*opacity((p[2]-106)/290)*range(p[3]*.37+.5,.5,1)*(1-.87*cover)*(1-.88*veil)*(active?1:(1-.6*unfold)*(1-.5*compare));
   const edge=active?accent:nearby?mint:cold;
   function place(x,y,z){return P(add(pos[n],[x*cos(a)+z*sin(a),y,-x*sin(a)+z*cos(a)]))}
   function shape(y,delta=0){
    const A=43+delta+rise*24+net*8,D=39+delta;
    return [[-A+8,-D],[A-8,-D],[A,-D+9],[A,D-9],[A-9,D],[-A+9,D],[-A,D-9],[-A,-D+9]].map(([x,z])=>place(x,y,z))
   }
   const lower=shape(35),upper=shape(-18),glaze=shape(-22,-3);
   // 뒤에 놓인 상자의 글과 선이 비치지 않게 몸통을 먼저 메운다
   for(const v of [lower,upper,...lower.map((q,i)=>[q,lower[(i+1)%8],upper[(i+1)%8],upper[i]])])line(v,edge,.93*alpha,0,true,'#051726');
   const fill=active?'#67320fc9':nearby?'#064354d9':'#092539dc';
   const dep=place(0,44,0);
   line([dep,P([pos[n][0],floor,pos[n][2]])],edge,.2*alpha,.75);
   line(shape(46),edge,.34*alpha,.9,true,'#10344959');
   line(lower,edge,.64*alpha,1.2,true,'#092e49');
   for(let i=0;i<8;i++){
    const j=(i+1)%8;
    const v=[lower[i],lower[j],upper[j],upper[i]];
    if((v[1][0]-v[0][0])*(v[3][1]-v[0][1])-(v[1][1]-v[0][1])*(v[3][0]-v[0][0])>0)
      line(v,edge,alpha*.49,.85,true,active?'#974723':'#14445b')
   }
   line(shape(-11),edge,.34*alpha,.8,true);
   line(upper,edge,.92*alpha,active?1.9:1.02,true,fill);
   line(glaze,edge,.61*alpha,.88,true,'#1886ae22');
   for(let l=0;l<6;l++){
     const start=-27+9*l;line([place(start,-23,-33),place(start,-23,-26)],edge,alpha*.78,1.05)
   }
   line([place(-20,-23,29),place(20,-23,29)],edge,.77*alpha,1.7);
   const ring=arc(26,q=>place(21*cos(TAU*q),-23,21*sin(TAU*q)));
   line(ring,edge,.7*alpha,1.05);
   const badge=place(0,-33,0),glowSize=range(p[3],.57,1.48)*unit;
   const scale=range(min(p[3]*.91,1.56)*unit,.43,1.94);
   if(!icons[n]&&typeof Path2D!=='undefined')icons[n]=new Path2D(glyph[n]);
   if(icons[n]){
    c.save();c.translate(badge[0],badge[1]);c.scale(scale,scale);
    dot([0,0],17.2,'#041c2c',.9*alpha);c.globalAlpha=.96*alpha;c.strokeStyle=K(active?amber:pale);c.lineWidth=1.65;c.stroke(icons[n]);c.restore()
   }
   // Reveal the three records along the local vertical axis. Their tethers
   // remain attached to the physical base as the viewing angle changes.
   const lift=active?max(unfold,windowAt(t,17.8,18.62,19.36,20.16),windowAt(t,59.5,60,60.7,61.33)):0;
   if(lift>.008){
    const depth=lift*min(1,1.38/p[3]);
    const glassColor=unfold>.1?mint:edge;
    for(let j=0;j<3;j++){
      const offset=-22-(j+1)*depth*34,y=offset-3;
      const corners=shape(offset,-3);
      const k=j===1?cold:glassColor;
      line(corners,k,.79*lift,1.22,true,j===1?'#18527b8a':'#15777c69');
      line([corners[5],upper[5]],k,.68*lift,.91,false,null,[2,3]);
      line([corners[3],upper[3]],k,.68*lift,.91,false,null,[2,3]);
      for(let h=0;h<4;h++){
        const v=h*9-15;
        line([place(-28,y,v),place(28-((h+j*7)%4)*7,y,v)],k,lift*.75,1.23)
      }
      line([corners[0],corners[1]],pale,.88*lift,1.62);
      spark(corners[4],1.86*unit,k,lift,15)
    }
   }
   if(active&&p[3]>1.04){
     const o=ramp(p[3],1.04,1.65);
     for(let j=0;j<3;j++){
       const d=41+j*9,step=-(1+.17*j)*turn*TAU;
       const pl=arc(36,u=>place(d*cos(u*TAU+step),-18-j*4,d*sin(u*TAU+step)));
       line(pl,edge,o*.45,1.2);line(pl.slice(0,6),edge,o*.93,2)
     }
     const sky=place(0,-92,0);
     line([place(0,-16,0),sky],edge,.56*o,1.15);
     for(let j=0;j<14;j++){
       const x=(j-7)*4.9,y=-62-sin(2*j+t*4)*10;
       line([place(x,-33,0),place(x,y,0)],edge,.35*o,1.6)
     }
     spark(sky,2.3*unit,edge,o,21)
   }
   // 숫자 밑에 이름 한 줄. 앞 벽의 높이와 폭에 들어가는 크기로 줄이고, 벽의 기울기에 맞춘다.
   const rim=[...lower,...upper].map(q=>q[0]),west=min(...rim),east=max(...rim),cx=(west+east)/2,reach=(east-west)*.24;
   const under=(poly,x)=>poly.reduce((y,q,i)=>{
     const r=poly[(i+1)%8];if((q[0]-x)*(r[0]-x)>0||q[0]===r[0])return y;
     return max(y,q[1]+(r[1]-q[1])*(x-q[0])/(r[0]-q[0]))
   },-1e6);
   // 아주 높은 데서 내려다보면 앞벽이 보이지 않는다. 그때는 이름을 적지 않는다(옆으로 서지 않게)
   const y1=under(upper,cx),y2=under(lower,cx),yl=under(lower,cx-reach),yr=under(lower,cx+reach),tall=min(y1,y2,yl,yr)<-1e5?0:y2-y1;
   if(tall>8){
     // 이름이 놓이는 높이에서 몸통이 실제로 차지하는 폭을 잰다. 모서리 쪽에서 보면 아래로 갈수록 좁아진다.
     const span=y=>{
      let l=1e6,r=-1e6;
      for(let i=0;i<8;i++){const j=(i+1)%8;for(const [a,b] of [[lower[i],lower[j]],[upper[i],upper[j]],[lower[i],upper[i]]]){
       if((a[1]-y)*(b[1]-y)>0||a[1]===b[1])continue;
       const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);l=min(l,x);r=max(r,x)
      }}
      return r>l?[l,r]:[cx,cx]
     };
     const name=tagOf(n),bold=active?600:400,mid=(y1+y2)/2,most=range(tall*.33,8,19),numeral=range(tall*.33,8,20);
     const seat=(str,y,most)=>{const [l,r]=span(mid+y+most*.45);return [fitted(str,most,(r-l)*.88,bold),(l+r)/2-cx]};
     // 두 줄(숫자 · 이름) → 이름을 조금 올린 두 줄 → 한 줄(숫자와 이름) → 숫자만. 서로 겹치거나 밖으로 나가지 않는 첫 꼴을 쓴다.
     let rows=null;const least=(window.devicePixelRatio||1)>=2?6:6.8; // 촘촘한 화면에서는 조금 더 작은 글까지 쓴다
     for(const [up,down] of [[-.2,.2],[-.26,.1]]){
      const [z,dx]=seat(name,tall*down,most);
      if(z>=least&&tall*(down-up)>=numeral*.38+z*.5+.6){rows=[[pad(n),0,tall*up,numeral,'monospace',550],[name,dx,tall*down,z,lettering,bold]];break}
     }
     if(!rows){const both=pad(n)+'  '+name,[z,dx]=seat(both,0,range(tall*.46,7,13));rows=z>=least?[[both,dx,0,z,lettering,bold]]:[[pad(n),0,0,numeral,'monospace',550]]}
     // 자막이 놓일 자리와 두 기록을 견줄 때에는 상자의 글을 먼저 옅게 한다
     const near=west<caption.edge+16?1-ramp(p[1]+tall*.4,brink*h-10,brink*h+20):1,ink=min(1,alpha*1.35)*(1-.65*compare)*near;
     c.save();c.translate(cx,mid);c.rotate(Math.round(Math.atan2(yr-yl,reach*2)*57.3)/57.3);
     for(const [str,dx,y,z,face,weight] of rows)textAt(str,dx,y,z,pale,ink,'center',weight,face);
     c.restore()
   }
   if(active){
     aura(p[0],p[1],135*glowSize,105*glowSize,edge,.32*alpha);
     spark(upper[4],2.8*glowSize,edge,alpha,18);
     // 상자를 통째로 두르는 크기. 이름 위를 지나지 않는다
     const roof=min(...upper.map(q=>q[1])),base=max(...lower.map(q=>q[1])),hx=(west+east)/2,hy=(roof+base)/2,radius=hypot((east-west)/2,(base-roof)/2)*1.05;
     for(let l=0;l<4;l++){
      const phi=turn*5+l*TAU/4;
      line(arc(13,q=>[hx+radius*cos(phi+q*.68),hy+radius*sin(phi+q*.68)]),edge,.72*alpha,1.33)
     }
   }
   if(cover<.65)canvasTargets.push({n,p,r:range(54*p[3],18,96)})
 }
 // 두 갈래는 상자 위로 지나간다. 받은 곳과 아직 모르는 곳이 어느 화면에서나 함께 보여야 한다.
 if(fork>0)ends.forEach((q,j)=>{const at=branch(q,j);cable(arc(40,v=>at(sent*v)),endTone(j),fork*.83,1.5*unit,!!j&&!track&&t>39)});
 // The travelling head stays above the parts. The lookup pans back without fabricating a reply.
 let head=P(point);
 const live=legs[s.index];
 if(live&&live[4]!=='camera'&&t<live[3])for(let f=0;f<6;f++){
   const x=max(0,s.u-.027*f);
   line(samples(live,max(0,x-.027),x,4),legTone(live),(1-f/6)*(light?.6:.72),(3.4-.35*f)*unit)
 }
 const lookupFade=(track?1:1-windowAt(t,50,50.7,54.5,55.3))*(1-unfold)*(mind.trail?0:1);
 if(visible(head)&&lookupFade>0){
   const r=unit*(6+sin(turn*78)*1.4);
   const q=(s.index<0||s.id)?0:sin(Math.PI*s.u);
   if(q>0){
    for(let j=0;j<36;j++){
     const lag=seeds[j][1]*.32,phase=j*2.399+t*4,d=17*q*seeds[j][3];
     const p=P(s.path(s.a,s.b,max(0,s.u-lag)));
     dot([p[0]+d*cos(phase),p[1]+d*sin(phase)],(1-lag)*1.4*unit,accent,q*.83)
    }
   }
   spark(head,r,accent,lookupFade,29);
   for(let i=0;i<18;i++){
    const a=turn*12+i*2.39,b=(i%7)*3+7;
    dot([head[0]+cos(a)*b*unit,head[1]+sin(a)*b*unit],1.2*unit,accent,.76*lookupFade)
   }
 }
 // 감리: 빛이 이번 건의 연결을 따라 한 방향으로 달린다
 if(mind.beam){
  const {list,u}=mind.beam,at=v=>{const z=range(v,0,.9999)*list.length,e=edges.find(q=>q.id===list[Math.floor(z)]);return P(s.path(e.a,e.b,z%1))},glow=windowAt(u,0,.05,.95,1);
  for(let i=0;i<16;i++){const a=max(0,u-.012*i),b=max(0,a-.012);if(Math.floor(a*list.length)===Math.floor(b*list.length))line([at(b),at(a)],mint,glow*(1-i/16)*.9,(3.6-.17*i)*unit)}
  spark(at(u),6*unit,mint,glow,24)
 }
 // Peripheral reflections and a few foreground flecks add parallax.
 if(!light)c.globalCompositeOperation='lighter';
 for(let i=0;i<31;i++){
  const [x,y,z,f]=seeds[i];
  const px=mod(x+.044*cos(turn+z*9)+s.yaw*.0037)*w,py=h*(.03+y*.93+.04*sin(turn*2+i));
  if(px<w*.21||px>w*.79)aura(px,py,f*57+9,f*64+7,i%5?cold:amber,.087*z)
 }
 c.globalCompositeOperation='source-over';
 const vignette=c.createRadialGradient(w*.5,h*.47,min(w,h)*.26,w*.5,h*.47,hypot(w,h)*.59);
 vignette.addColorStop(0,'#01091400');vignette.addColorStop(.76,'#00081c3d');vignette.addColorStop(1,'#000009ca');
 c.globalAlpha=1;if(!light){c.fillStyle=vignette;c.fillRect(0,0,w,h)}
 const fade=c.createLinearGradient(0,0,0,h);
 for(const [at,a] of mind.bare?[[0,.9],[.09,0],[.9,0],[1,.94]]:[[0,1],[.03,.99],[.1,.84],[.22,0],[brink-.065,0],[brink,.8],[brink+.07,.96],[.985,1],[1,1]])fade.addColorStop(min(1,at),wash(a));
 c.fillStyle=fade;c.fillRect(0,0,w,h);
 // Two synthetic recipients. Only the first acknowledgement is emitted.
 if(fork>0){
   const r=ringR;
   ends.forEach((q,j)=>{
     const col=endTone(j),at=branch(q,j);
     if(sent>0&&sent<1)spark(at(sent),3.8*unit,amber,fork,15);
     const back=j?36.8:35.6;if((track||!j)&&t>back&&t<back+2.9)spark(at(1-ramp(t,back,back+2.9)),4.3*unit,mint,fork,21);
     aura(q[0],q[1],r*2.9,r*2.7,col,fork*.43);
     dot(q,r,'#051a28',fork*.95);
     for(let l=0;l<3;l++)line(arc(26,v=>[q[0]+(r+4)*cos(l*TAU/3+v*1.75+turn*5),q[1]+(r+4)*sin(l*TAU/3+v*1.75+turn*5)]),col,fork,1.7);
     textAt(j?say.second:say.first,q[0],q[1],22*size,col,fork,'center',650);
     if(table){
      const {rows,f,line:step,edge,last,wide,tall,x,y}=table[j];
      c.globalAlpha=fork*.93;c.fillStyle=K('#031623');c.fillRect(x,y,wide,tall);
      line([[x,y],[x+wide*.34,y]],col,fork,2);line([[x,y+tall],[x+wide,y+tall]],col,fork*.5,1);
      rows.forEach(([str,state],i)=>{const top=i===last,weight=top?600:400;textAt(str,x+edge,y+edge*.45+step*(i+.5),fitted(str,f,wide-edge*2,weight),state==='open'?fire:top?col:state==='ok'?pale:cold,fork*(state==='wait'?.55:1),'left',weight)});
      tiles.push({x:min(x,q[0]-r),y:q[1]-r-10,width:max(wide,r*2),height:y+tall-q[1]+r+12,n:6,blank:rows.some(r=>r[1]==='open')?'b':''});return
     }
     const name=t<31?say.sent:(track||!j)&&t>38.4?say.got:j&&t>39.9?say.open:say.relay;
     const ty=q[1]+r+23*size,letter=fitted(name,16*size,min(w*.3,190*size),600),plate=max(132*size,widths.get('bold'+name)*letter+22*size);
     c.globalAlpha=fork*.89;c.fillStyle=K('#031623');c.fillRect(q[0]-plate/2,ty-14*size,plate,28*size);
     textAt(name,q[0],ty,letter,col,fork,'center',600);
     tiles.push({x:q[0]-plate/2,y:q[1]-r-16,width:plate,height:r*2+18+37*size,n:6})
   })
 }


 const panel=(x,y,W,H,o,col,outline=true)=>{
   const d=[[x,y+8],[x+9,y],[x+W-19,y],[x+W,y+15],[x+W,y+H],[x+14,y+H],[x,y+H-13]];
   const g=c.createLinearGradient(x,y,x+W,y+H);g.addColorStop(0,K('#0b3449fa'));g.addColorStop(.5,K('#061f34f7'));g.addColorStop(1,K('#041625f2'));
   line(d,col,o,outline ? .8:0,true,g);
   line([[x+10,y],[x+W*.34,y]],col,o,2.1);
   line([[x+W,y+H-19],[x+W,y+H]],col,o,2.2);
 };
 if(plate){
   const {x,y,W,H,factor,end}=plate;
   dot(end,2.45,accent,.94*labelAlpha);
   panel(x,y,W,H,labelAlpha,accent);
   textAt(pad(badgeId)+'   /   '+(k>9?say.check:say.request),x+17*factor,y+22*factor,12.5*factor,accent,labelAlpha);
   textAt(explain.name,x+17*factor,y+55*factor,fitted(explain.name,25*factor,W-32*factor,600),pale,labelAlpha,'left',600);
   if(displayFields>.85)explain.bits.forEach((b,j)=>{
     textAt(pad(j+1),x+18*factor,y+(86+23*j)*factor,10.7*factor,cold,labelAlpha);
     textAt(b,x+47*factor,y+(86+23*j)*factor,fitted(b,14.5*factor,W-60*factor),pale,labelAlpha)
   });
   tiles.push({x,y,width:W,height:H,n:badgeId})
 }
 // Pull the three fields out of the selected assembly. Preserve its
 // footprint and depth cues. Each field opens the corresponding proof.
 if(unfold>.005&&s.id){
  const n=s.id,p=projection[n],info=fn(n),o=unfold;
  const returnTo=P(add(pos[n],[0,108*o,0]));
  line([returnTo,P(add(pos[n],[0,40,0]))],mint,o*.9,1,false,null,[3,4]);
  line(arc(42,u=>P(add(pos[n],vec(u*TAU,46,108*o)))),mint,.7*o,1.5);
  const compact=w<630||short,flat=h<462;
  const m=range(min(w/1160,h/700),.72,1.42);
  const H=flat?35:compact?39:51*m;
  const W=compact?min(w*(flat?.47:.52),216):min(w*.285,229*m);
  const spread=flat?41:compact?46:69*m;
  const cy=compact?range(h*.31,130,h*.46):max(130,h*.41);
  const endX=compact?max(9,w*.05):w*.105;
  const origin=[p[0],p[1]-11];
  const col=spatialStory[k].tone;
  const cX=compact?w*.29:w*.21;
  const titleY=max(flat?63:92,cy-spread-H*.5-23);
  if(!flat)textAt(pad(n)+'   '+info.name,cX,titleY,fitted(pad(n)+'   '+info.name,compact?16:19*m,min(cX-6,w-cX)*2,600),pale,o,'center',600);
  const facts=mind.fields?.(n);
  info.bits.forEach((field,j)=>{
    const sign=j-1,b=1-(1-o)*(1-o),a=o*o;
    const right=lerp2(origin,[endX+W+(compact?3:13*m)*sign,cy+spread*sign],b);
    const end=P(add(pos[n],[0,-22-(3-j)*o*34*min(1,1.38/p[3]),0]));
    const edge=j===1?mint:cold;
    const inX=right[0]+(end[0]-right[0])*.56;
    const wire=[right,[inX,right[1]],end];
    cable(wire,edge,.81*o,1.25);spark(end,1.8*m,edge,o,15);
    const x=right[0]-W*b,y=right[1]-H*b*.5;
    const skin=[[x,y-6*b],[right[0]-10*b,y],[right[0],y+9*b],[right[0],y+H*b],[x+12*b,y+H*b+6*b],[x,y+H*b-3*b]];
    const g=c.createLinearGradient(x,y,right[0],y+H);g.addColorStop(0,K('#19506edb'));g.addColorStop(.56,K('#09293cf8'));g.addColorStop(1,K('#041c2ef3'));
    line(skin,edge,.98*o,1.15,true,g);line([skin[5],skin[0],skin[1]],edge,.68*o,1.5);
    line([skin[4],[x+W*b*.41,skin[4][1]-1]],edge,o,1.8);
    if(o>.3){
      textAt(pad(j+1),x+W*b*.12,right[1],compact?10:12*m,edge,a,'center',550,'monospace');
      const value=facts?.[j],step=H*.205;
      if(value){
       textAt(field,x+W*b*.25,right[1]-step,fitted(field,compact?min(13.5,W*.075):flat?12.5:15.5*m,W*.55,550),pale,a*.88,'left',550);
       textAt(value,x+W*b*.25,right[1]+step*1.06,fitted(value,compact?min(12.5,W*.07):flat?12:14*m,W*.58,600),'#ffdaa7',a,'left',600)
      }else textAt(field,x+W*b*.25,right[1],fitted(field,compact?min(15,W*.095):18*m,W*.55,550),pale,a,'left',550);
      textAt('↗',right[0]-W*b*.09,right[1],13,edge,a,'right')
    }
    if(o>.8)tiles.push({x,y,width:W,height:H,n})
  });
  if(!compact&&h>520&&w>880){
    const a=[p[0]+28*m,p[1]+25*m],b=[min(w*.717,p[0]+w*.16),h*.688];
    line([a,[b[0]-18*m,b[1]],b],col,.77*o,1.15);
    const src=basis();textAt(src,b[0]+6,b[1],fitted(src,range(w/104,10,15),w-b[0]-16),pale,o)
  }
 }
 // Compare the two synthetic records in place. The common line is
 // semantically aligned; the originals remain intact in the source sheets.
 let panes=[];
 if(duo){
   const {seen,compact,fs,W,H,wide,far,offset,mid}=duo,col=match>.62?mint:amber;
   const sk=compact?min(6,w*.014):min(8,w*.008);
   const pane=(first,o)=>{
    const tint=first?mint:amber,n=first?1:10,sign=first?-1:1;
    const {center,pr}=duo.at(first);
    const dx=sign*sk*(1-match),x=center[0]-W/2,y=center[1]-H/2;
    const xx=pr[0]-W/2,yy=pr[1]-H/2;
    const face=[[xx,yy+dx],[xx+W-12,yy-dx],[xx+W,yy+10-dx],[xx+W,yy+H+dx],[xx+11,yy+H-dx],[xx,yy+H-10-dx]];
    const bg=c.createLinearGradient(xx,yy,xx+W,yy+H);bg.addColorStop(0,K(first?'#0b484deb':'#422e21ee'));bg.addColorStop(.56,K('#042135ed'));bg.addColorStop(1,K('#041323f2'));
    const alpha=o*(1-ramp(match,.12,.36));
    line(face,tint,alpha,1.12,true,bg);line([face[0],lerp2(face[0],face[1],.38)],tint,alpha,2.6);
    const f=min(fs,W/20,H/4.94),left=xx+f,room=W-2*f;
    textAt(first?'01   /   '+say.ask:'10   /   '+say.hand,left,yy+H*.206,f*.8,tint,alpha,'left',600);
    const whole=first||track===1,above=whole?say.lead:copy[tongue].hand;textAt(above,left,yy+H*.486,fitted(above,f,room,550),pale,alpha,'left',550);
    if(whole){
      const ask=joined(),told=mind.known||track===1;textAt(ask,left,yy+H*.765,fitted(ask,f,room,600),told?mint:pale,alpha,'left',told?600:550);
      if(told)line([[left,yy+H*.91],[xx+W-f,yy+H*.91]],mint,alpha*.68,1)
    }else{
      line([[left,yy+H*.844],[xx+W-f,yy+H*.844]],amber,.84*alpha,1,false,null,[3,5]);
      if(seen>.91)textAt(say.blank,left,yy+H*.721,fitted(say.blank,f*.76,room),amber,alpha)
    }
    if(o>.45)panes.push({x,y,width:W,height:H,n,sign,dx:compact?0:1,dy:compact?1:0,far})
   };
   pane(false,compare);pane(true,seen*compare);
   const o=compare*ramp(match,.36,.58);
   const f=min(fs,wide/23,h/22),D=f*8.3,x=mid[0]-wide/2,y=mid[1]-D/2;
   if(o>.001){
    aura(...mid,wide*.93,D*1.6,'#0aa597',o*.34);
    panel(x-7,y-6,wide,D,o*.69,mint);panel(x+6,y+5,wide,D,o*.74,amber);
    panel(x,y,wide,D,o,'#b6fbf7');
    const pair='01   '+say.ask+'    ×    10   '+say.hand;textAt(pair,x+f,y+1.07*f,fitted(pair,f*.76,wide-5*f,600),pale,o,'left',600);
    textAt('L446',x+wide-f,y+1.07*f,f*.69,cold,o,'right',500,'monospace');
    line([[x+f,y+1.9*f],[x+wide-f,y+1.9*f]],cold,o*.5);
    textAt(say.both,x+f,y+2.82*f,f*.76,mint,o);
    textAt(say.send,x+wide-f,y+2.82*f,fitted(say.send,f*.94,wide-2.6*f-f*.76*(widths.get('normal'+say.both)||(fitted(say.both,1,99),widths.get('normal'+say.both))),550),pale,o,'right',550);
    const verdict=track?say.kept:say.lost;textAt(verdict,x+f,y+4.36*f,fitted(verdict,f*.77,wide-2*f,600),track?mint:amber,o,'left',600);
    c.fillStyle=K(track?'#15777c':'#7b4a20');c.globalAlpha=(light?.85:.61)*o;c.fillRect(x+f*.77,y+5.02*f,wide-f*1.54,f*1.56);
    const lost=mind.quiet&&!track?say.blank:copy[tongue].phrase;textAt(lost,x+f,y+5.81*f,fitted(lost,f,wide-2*f,600),track?'#d2fff4':'#ffdaa7',o,'left',600);
    const under=track?say.same:mind.mended?say.mended:say.cause;textAt(under,x+f,y+7.42*f,fitted(under,f*.78,wide-2*f),pale,o);
    if(o>.42)panes=[{x,y,width:wide,height:D,n:0,sign:0,dx:compact?0:1,dy:compact?1:0,far}]
   }
   const cue=compare*(1-ramp(t,79.4,80.4));
   if(seen>.95&&h>480&&belt<.5&&cue>.01){
    const label=(compact?'↕  ':'↔  ')+(match>.55?say.part:compact?say.stack:say.slide),plate=max(fs*14.6,(fitted(label,1,99,550),widths.get('bold'+label))*fs*.77+fs*1.6);
    const py=mid[1]+max(D/2*match,(compact?offset:h*.042)+H*.5)+fs*1.84;
    c.fillStyle=K('#021525');c.globalAlpha=.95*cue;c.fillRect(mid[0]-plate/2,py-fs*.88,plate,fs*1.76);
    textAt(label,mid[0],py,fs*.77,col,cue,'center',550)
   }
 }
 // Arc length in screen x is monotone even as the camera turns. The
 // moving bead and the ribbon are the same record, not a second timeline.
 const grip=timeArc(w,h,t),onArc=stamp=>timeArc(w,h,stamp);
 if(belt>.008){
   const S=min(w/1050,h/640),scale=range(S,.58,1.6);
   const bandY=onArc(42)[1];
   const shade=c.createLinearGradient(0,0,0,bandY+90*scale);
   const dusk=light?wash:a=>'rgba(3,21,39,'+a+')';shade.addColorStop(0,dusk(0));shade.addColorStop(.52,dusk(.89));shade.addColorStop(1,dusk(0));
   c.globalAlpha=belt;c.fillStyle=shade;c.fillRect(0,0,w,bandY+90*scale);
   const color=spatialStory[k].tone;
   const v=lerp2(head,grip,belt);
   // 띠의 빛점에서 곧게 내려와 그때의 상자로 부드럽게 이어지는 가는 점선 하나
   const stem=arc(44,z=>bend(v,[v[0],lerp(v[1],head[1],.62)],[head[0],lerp(v[1],head[1],.38)],head,z));
   if(visible(head,30)&&compare<.08){
    line(stem,color,.62*belt,1.15*scale,false,null,[2*scale,5*scale]);
    if(t<50||t>55)spark(head,3.3*scale,color,belt,18)
   }
   const yScale=range(min((h-220)/450,w/920),.46,.96);
   const book=slim(w,h);
   const slice=(u,r)=>{const a=onArc(u);return [a[0],a[1]-r*yScale*(1+.38*abs(u/42-1))]};
   for(let j=0;j<3;j++){
     line(arc(100,u=>slice(u*duration,-j*4.5)),j?cold:pale,belt*(j?.24:.57),.84)
   }
   for(let j=0;j<15;j++){
     const event=spatialStory[j],a=event.start,b=event.end,mid=(a+b)/2;
     const active=j===k,prev=j<k,col=active?event.tone:prev?'#97cfd4':cold;
     const d=min(.19,94/w),lift=active?min(13,h/51):0;
     const z=5+lift,top=(book?74/yScale:max(55,30/yScale))+lift;
     const face=[slice(a+d,z),slice(b-d,z),slice(b-d,top-5),slice(b-d-.49,top),slice(a+d,top)];
     const center=slice(mid,(z+top)/2);
     const width=face[1][0]-face[0][0];
     const g=c.createLinearGradient(...face[0],...face[3]);
     g.addColorStop(0,K(active?'#614223e6':'#0b3a55c5'));g.addColorStop(1,K(active?'#543623be':'#12527575'));
     line(face,col,.95*belt,0,true,'#051726');line(face,col,belt*(active?.97:.62),active?1.45:.8,true,g);
     line([face[3],face[4]],col,belt*(active?1:.66),active?2:1);
     if(active){
      cable([slice(mid,0),slice(mid,z)],col,belt,1.3);
      aura(...center,max(19,width),55*scale,col,.3*belt)
     }
     if(book){
      const y0=slice(mid,top)[1],long=slice(mid,z)[1]-y0-25,tag=stop(j)[1],most=min(w<440?10:w<600?11:12.5,width-6),weight=active?600:400,ink=active?'#fff6df':pale;
      textAt(pad(j+1),center[0],y0+12,min(11.5,width*.52),active?pale:col,belt,'center',600,'monospace');
      if(tongue==='ko'){
       const tallOf=ch=>ch===' '?.42:ch==='·'?.55:1.08,letter=min(most,long/[...tag].reduce((a,ch)=>a+tallOf(ch),0));let y=y0+21;
       for(const ch of tag){const step=tallOf(ch)*letter;if(ch!==' ')textAt(ch,center[0],y+step/2,letter,ink,belt*(active?1:.92),'center',weight);y+=step}
      }else{c.save();c.translate(center[0],y0+21);c.rotate(Math.PI/2);textAt(tag,0,0,fitted(tag,most,long,weight),ink,belt*(active?1:.92),'left',weight);c.restore()}
     }
     // 윗줄은 그림과 숫자, 아랫줄은 이름. 칸의 폭에 들어가는 크기로 줄이고 칸의 기울기에 맞춘다.
     else if(width>11){
      const tall=abs(slice(mid,z)[1]-slice(mid,top)[1]),tag=stop(j)[1],weight=active?600:400;
      const small=fitted(tag,range(12.5*scale,9,17),width-4,weight),named=w*.872*5/duration>33&&tall>24&&small>=7;
      const numeral=min(max(10,13*scale),max(8,width*.62)),mark=named&&width>44?eventIcon(j):null,f=numeral*1.12/26,up=named?-tall*.19:0;
      c.save();c.translate(...center);c.rotate(Math.atan2(face[1][1]-face[0][1],face[1][0]-face[0][0]));
      if(mark){c.save();c.translate(-numeral*.78,up);c.scale(f,f);c.strokeStyle=K(active?'#fff6df':pale);c.globalAlpha=belt*(active?1:.78);c.lineWidth=1.9;c.stroke(mark);c.restore()}
      textAt(pad(j+1),mark?numeral*.72:0,up,numeral,active?pale:col,belt,'center',600,'monospace');
      if(named)textAt(tag,0,tall*.23,small,active?'#fff6df':pale,belt*(active?1:.9),'center',weight);
      c.restore()
     }
     dot(onArc(a),j===k?2.9:1.7,col,belt)
   }
   cable(arc(75,q=>onArc(q*t)),color,.91*belt,1.7*scale);
   spark(v,5.5*scale,color,belt,28);
   const r=12*scale;
   for(let m=0;m<2;m++)line(arc(28,u=>[v[0]+r*cos(m*Math.PI+u*2.62+.26),v[1]+r*sin(m*Math.PI+u*2.62+.26)]),color,belt,1.35);
   const label=(manual.grab?'↔  ':'')+pad(k+1)+'  /  '+stop(k)[0]+(manual.grab?'':'     ·     '+say.drag);
   if(h>412&&!(manual.grab&&compare>.1)){
     const size=fitted(label,range(w/83,12,18),w*.9,550),len=widths.get('bold'+label)*size+31;
     const x=range(v[0],len*.5+4,w-len*.5-4),y=max(grip[1],timeArc(w,h,arcTime(x+Math.sign(w/2-x)*len*.5,w))[1])+26*scale+5;
     c.fillStyle=K('#041623');c.globalAlpha=.83*belt;c.fillRect(x-len/2,y-size,len,2*size);
     textAt(label,x,y,size,color,belt,'center',550)
   }
 }
 if(captions&&!(h<330&&unfold>.4)){
  const {f,a,strings,start}=caption;
  const color=spatialStory[k].tone;
  const title=mind.cap?.title||pad(k+1)+'    /    '+stop(k)[0];
  const fadeIn=(.8+.2*ramp(t,beats[k],beats[k]+.5))*(1-.2*ramp(t,beats[k+1]-.23,beats[k+1]));
  const halo=(str,x,y,sz,face)=>{c.globalAlpha=.92;c.strokeStyle=wash(1);c.lineWidth=sz*.8;c.font=(face==='bold'?'600':'400')+' '+sz+'px '+lettering;c.textAlign='left';c.textBaseline='middle';c.strokeText(str,x,y)};
  if(!(h<330&&belt>.4))halo(title,a+36*size,start-f*1.34,f*.69,'bold');strings.forEach((str,i)=>halo(str,a,start+i*f*1.32+4*(1-fadeIn),f,'normal'));
  const brief=h<330&&belt>.4;
  if(!brief)line([[a,start-f*1.34],[a+26*size,start-f*1.34]],color,.99,1.8);
  if(!brief)textAt(title,a+36*size,start-f*1.34,f*.69,color,fadeIn,'left',600);
  strings.forEach((str,i)=>textAt(str,a,start+i*f*1.32+4*(1-fadeIn),f,'#f5fdff',fadeIn,'left',500));
  const boxX=short?w*.05:w*.031,boxY=short?25:33*size;
  const badgeText=texts[tongue].caseTag+(track?'  ·  '+say.normal:'');textAt(badgeText,w-boxX,boxY,14*size,amber,1,'right');
 }
 if(mind.bare){const tag=texts[tongue].caseTag+(track?'  ·  '+say.normal:'');textAt(tag,w-14,17,12,amber,.95,'right')}
 c.restore();
 return {s,canvasTargets,wires,tiles,projected:projection,head,grip,belt,panes,match,lookupFade,fork,split:splitY-ringR}
}

const css=`
:host{--card:linear-gradient(168deg,#0c2b3d,#09212f 46%,#081923);--card-top:#0c2a3b;--card-end:#081a25;--on:#06231c;--fire:#ff9f6e;--quote:#ffffff0a;--text:#daf7ff;--bright:#fff;--hover:#89edff14;--option:#061823;--option-text:#ccecff;--rail:#b4d3e0;--track:#294958;--run:linear-gradient(90deg,#57c5d4,#a4fff5);--run-glow:0 0 9px #43e6e8ae;--bead:#f9ecd1;--bead-glow:0 0 8px #ffd095;--tick:#95bec9;--clock:#bcd6df;--task:#cbe6ee;--pressed:#ffd28d;--near-text:#c8e3ea;--near-bg:#041625ad;--near:linear-gradient(100deg,#043445ef,#071726e8);--near-side:#67deed;--near-line:#337285;--near-hover:#125265;--view-line:#2b5161;--view:#03121de3;--tile-line:#2c495d;--head-text:#c7dcdf;--sub-head:#d9f5fa;--field-line:#43616a;--field:#11232c;--pick-line:#42666d;--soft:#a9c6ca;--mark:#234552;--mark-text:#bbfff2;--fold-line:#143343;display:block;position:absolute;inset:0;z-index:3;isolation:isolate;container-type:size;color-scheme:dark;background:var(--ground,#0f1318);color:var(--text);font:400 15px/1.48 var(--label,system-ui,sans-serif);--edge:#264756;--dim:#9fbeca;--lit:#87ecfa;--warm:#ffc180;--mint:#90ffde;--pad:clamp(14px,3.1cqw,66px)}
:host([hidden]),[hidden]{display:none!important}
:host([data-skin=paper]){color-scheme:light;--card:linear-gradient(168deg,#f8f5ec,#f2ede0 60%,#ece6d8);--card-top:#f7f4eb;--card-end:#ede7da;--on:#f8f5ec;--fire:#a83f17;--quote:#1e5f4e0e;--text:#2b2a26;--edge:#c3bba9;--dim:#5a564d;--lit:#1f5b70;--warm:#8a4a10;--mint:#1e5f4e;--bright:#111;--hover:#1e5f4e17;--option:#f3efe3;--option-text:#2b2a26;--rail:#4f4c45;--track:#c3bba9;--run:linear-gradient(90deg,#4e8493,#1e5f4e);--run-glow:none;--bead:#8a4a10;--bead-glow:none;--tick:#9a9384;--clock:#4f4c45;--task:#2b2a26;--pressed:#8a4a10;--near-text:#2b2a26;--near-bg:#f3efe3d9;--near:#f5f1e6f2;--near-side:#1e5f4e;--near-line:#cfc8b8;--near-hover:#dfe8de;--view-line:#c3bba9;--view:#f3efe3e6;--tile-line:#cfc8b8;--head-text:#4f4c45;--sub-head:#201f1c;--field-line:#b3ab99;--field:#f3efe3;--pick-line:#b3ab99;--soft:#5f5c53;--mark:#f0cd9f;--mark-text:#3c2408;--fold-line:#cfc8b8}
*{box-sizing:border-box}h1,h2,h3,p,small{margin:0;font-weight:400}button,input,select{appearance:none;color:inherit;background:none;font:inherit;min-height:42px;margin:0;border:0;padding:0;cursor:pointer;touch-action:manipulation}
button{display:inline-flex;justify-content:center;align-items:center;gap:7px;white-space:nowrap}
button:hover,select:hover{color:var(--bright);background:var(--hover)}
button:disabled{opacity:.42;cursor:default;background:none}
.pages.lit{outline:2px solid var(--warm);outline-offset:4px;border-radius:2px}
button:focus-visible,select:focus-visible,input:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--warm);outline-offset:-2px}
select{padding:0 6px;text-align:center}select option{background:var(--option);color:var(--option-text)}
#frame{position:absolute;inset:0;overflow:hidden}
#glass{position:absolute;inset:0;display:block;width:100%;height:100%;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
#glass.target{cursor:pointer}#glass.drag{cursor:grabbing}
nav,.row,.branch,.switch,.pick,.zoomhead{display:flex;align-items:center}
#rail{position:absolute;bottom:0;left:0;width:100%;color:var(--rail);font-size:clamp(12px,1.01cqw,17px);padding:0 var(--pad) max(4px,env(safe-area-inset-bottom));background:linear-gradient(var(--clear,transparent),var(--ground,#0f1318) 58%);display:block}
#track{position:relative;height:18px;display:flex;align-items:center}
#track:before,#progress{position:absolute;content:"";left:0;height:2px;right:0;background:var(--track)}
#progress{right:auto;background:var(--run);box-shadow:var(--run-glow);pointer-events:none}
#progress:after{position:absolute;content:"";width:9px;height:9px;transform:rotate(45deg);right:-4px;top:-3.5px;background:var(--bead);box-shadow:var(--bead-glow)}
#ticks{position:absolute;inset:0;pointer-events:none}
#ticks i{position:absolute;width:2px;height:8px;top:5px;background:var(--tick)}
#time{position:absolute;width:100%;inset:-9px 0;opacity:0;min-height:34px;touch-action:pan-y;z-index:1}
#track:focus-within{outline:1px solid var(--warm)}
.row,.zoomhead{justify-content:space-between}
.branch{gap:clamp(5px,.85cqw,17px)}
#rail button{min-width:39px;padding:0 5px}
#rail #play{justify-content:start;min-width:6.5em;color:var(--mint);font-weight:600}
#clock{font:400 .95em ui-monospace,monospace;letter-spacing:.015em;color:var(--clock);white-space:nowrap}
#rail .tasks{color:var(--task);gap:8px}
#rail .tasks button{padding-inline:9px;font-weight:500}
#hold,#align{color:var(--mint)}
#rail .tasks button[aria-pressed=true]{color:var(--pressed);box-shadow:inset 0 -2px currentColor}
#neighbors{position:absolute;right:6.5%;top:41%;transform:translateY(-50%);width:clamp(150px,16%,280px);display:grid;gap:4px;max-height:39%;overflow:auto;font-size:clamp(12px,1.05cqw,18px);scrollbar-width:thin}
#neighbors small{color:var(--near-text);padding:3px 8px;background:var(--near-bg)}
#neighbors button{justify-content:flex-start;gap:.87em;min-height:39px;padding:0 10px;background:var(--near);border-left:2px solid var(--near-side);border-bottom:1px solid var(--near-line)}
#neighbors button:hover{background:var(--near-hover)}
#neighbors i{color:var(--mint);font:400 .9em ui-monospace,monospace}
@container(max-width:950px){#rail .tasks{gap:3px}#rail .tasks button{padding:0 3px}#speed{display:none}}
@container(max-width:740px){#clock{display:none}}
@container(max-width:650px) or (aspect-ratio < 1.05){#neighbors{width:35%;right:4%;top:40%;max-height:33%}#neighbors button{padding:0 5px;gap:6px;min-height:34px}}
@container(max-width:610px){
 #rail .tasks{order:-1;position:absolute;top:21px;right:var(--pad);width:auto;gap:5px}
 #rail .branch:first-child{width:calc(100% - 127px)}#rail:has(#align:not([hidden])) .branch:first-child{width:calc(100% - 174px)}
 #rail #speed,#rail #clock{display:none}#rail .tasks button{font-size:12px;padding:0 4px}
}
@container(max-width:390px){#rail #prev,#rail #next{display:none!important}}
@container(max-height:460px){#neighbors{top:43%;right:4%;max-height:35%;width:26%}#neighbors button{min-height:30px}}
@container(max-height:460px) and (min-width:611px){#inspect{right:auto;left:50%;transform:translateX(-50%)}}

#trace{color:var(--warm)}#source{color:var(--lit)}
#inspect{position:absolute;top:54px;right:var(--pad);display:flex;gap:8px;align-items:center;z-index:2;border-bottom:1px solid var(--view-line);background:var(--view);padding:0 10px;font-size:13px}
#inspect button{min-width:34px}#inspect #follow{color:var(--mint)}
#access{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
#deck{position:absolute;inset:0;overflow:auto;background:var(--sheet,#0f1318f5);backdrop-filter:blur(16px);padding:10px var(--pad);overscroll-behavior:contain}
#tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin:0 auto;padding:12px 0;max-width:1570px}
#tiles button{display:flex;flex-direction:column;gap:6px;justify-content:center;line-height:1.2;color:var(--lit);font-size:clamp(11px,1cqw,16px);min-width:0;height:max(95px,25cqh);padding:3px;grid-column:var(--c);grid-row:var(--r);border-bottom:1px solid var(--tile-line)}
#tiles button svg{width:100%;height:calc(100% - 28px);pointer-events:none}#tiles button span{white-space:normal}
#proof .switch{flex-wrap:wrap}
#proof,#decision{position:absolute;inset:0;z-index:9;background:var(--sheet,#0f1318f5);padding:0 var(--pad) 15px;overflow:auto;overscroll-behavior:contain;backdrop-filter:blur(14px)}
.zoomhead{gap:10px;font-size:clamp(13px,1.14cqw,19px);padding:7px 0;flex-wrap:wrap;border-bottom:1px solid var(--edge)}
.zoomhead button{padding:0 10px;color:var(--head-text)}
.zoomhead #close,.zoomhead #done{color:var(--mint)}
.switch{gap:8px}
.switch [aria-pressed=true]{color:var(--mint);box-shadow:inset 0 -2px var(--mint)}
#synthetic,#decision small{color:var(--warm)}
.expanded{display:grid;grid-template-columns:minmax(0,1fr) clamp(275px,28%,460px);align-items:center;gap:var(--pad);min-height:calc(100% - 65px)}
#art{display:grid;justify-items:center;min-width:0;align-self:start;position:sticky;top:0}
#art svg{display:block;width:100%;height:auto;max-width:max(510px,calc(142cqh - 155px));font-family:var(--label,system-ui,sans-serif)}
svg [data-go]{cursor:pointer}
svg [data-go]:hover,svg [data-go]:focus-visible{filter:brightness(1.5)}
:host([data-skin=paper]) svg [data-go]:hover,:host([data-skin=paper]) svg [data-go]:focus-visible{filter:brightness(.86) contrast(1.15)}
svg text{pointer-events:none;user-select:none}
#details{border-left:1px solid var(--edge);padding:10px 0 15px clamp(15px,1.5cqw,24px);font-size:clamp(14px,1.05cqw,18px);line-height:1.67;word-break:keep-all;overflow-wrap:break-word;margin:12px 0}
#details h2{font-size:1.52em;letter-spacing:-.035em;line-height:1.36;margin:10px 0}
#details p{margin:9px 0 12px}
#details small{color:var(--dim)}
#details .tone{color:var(--warm)}
#details h3{font-size:.95em;color:var(--sub-head);margin:16px 0 4px}
#details button,#details select{font-size:.92em;color:var(--lit);text-align:left}
#details select{width:100%;padding:6px 10px;border:1px solid var(--field-line);background:var(--field)}
.pick{gap:12px;flex-wrap:wrap}
.pick button{padding:4px 10px;border:1px solid var(--pick-line)}
#details button.edge{display:flex;gap:4px;border-top:1px solid var(--edge);width:100%;align-items:center;justify-content:space-between;white-space:normal}
#details button.edge b{font-weight:450;font-size:.84em;color:var(--soft)}
#decision{display:flex;align-items:center;justify-content:center;padding-block:16px}
#compare{margin:auto;max-width:660px;width:100%;font-size:clamp(14px,1.25cqw,19px);line-height:1.75}
#compare h2{font-size:1.4em;line-height:1.45;margin:22px 0}
#compare p{margin:12px 0 17px}
#compare b{color:var(--warm);display:block;margin-bottom:3px;font-size:.9em}
#compare mark{background:var(--mark);color:var(--mark-text)}
#append{padding:9px 19px;border:1px solid var(--mint);color:var(--mint)}
#decision .pick{margin-bottom:14px}#decision .pick button{color:var(--mint);padding:8px 13px;font-size:.94em;white-space:normal}
#status{color:var(--mint)}#decision small{display:block;line-height:1.5}
#append{margin-top:12px}#again{color:var(--lit);padding:0 12px;margin:10px 0 0 -12px}
@container(max-width:1120px){#rail button{padding:0 4px;min-width:33px}.branch{gap:6px}}
@container(max-width:890px){
 #tiles{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}#tiles button{height:max(82px,16cqh);grid-row:var(--c);grid-column:var(--r)}
 .expanded{display:block}#art{position:static}#details{border:0;padding:6px 0 11px}
 #clock{font-size:11px}#rail button{min-width:30px}#rail #play{min-width:5.9em}
 .branch{gap:2px}
}
@container(max-width:730px){#rail #prev,#rail #next{display:none}}
@container(max-width:610px){
 .row{flex-wrap:wrap}.branch{width:100%;justify-content:space-between}
 #rail #prev,#rail #next{display:flex}#rail{font-size:12px}
 #rail button,#rail select{min-height:39px}#rail #play{min-width:6.2em}#clock{font-size:11px}
 #rail .branch:last-child{border-top:1px solid var(--fold-line)}
 #inspect{top:43px;justify-content:center;gap:3px;font-size:12px;right:4%;left:4%}#inspect button{min-width:29px}
 .zoomhead{font-size:12px;gap:4px}.zoomhead button{padding:0 5px}.switch{gap:2px}
 #tiles button{font-size:10px}#synthetic{font-size:11px}
}
@container(max-height:460px) and (min-width:611px){
 #rail button,#rail select{min-height:31px}#rail{font-size:11px}#inspect{top:36px;font-size:11px;right:auto;left:50%;transform:translateX(-50%)}#inspect button{min-height:33px}
 #rail #prev,#rail #next,#clock{display:none}
 #rail .branch{width:auto;gap:3px;border:0}#rail .row{flex-wrap:nowrap}#rail #play{min-width:auto}
 #compare{font-size:13px}#compare h2{margin:8px 0}
}

/* 한 건 따라가기: 전시 옆(좁은 화면에서는 아래)에 붙는 칸. 전시는 남은 자리에 맞춰 다시 그려진다 */
#view{position:absolute;inset:0}
#frame{--railh:66px;--dock:clamp(318px,29cqw,440px);--tray:clamp(236px,54cqh,440px)}
#frame.with #view{right:var(--dock)}
#rail #case{color:var(--on);background:var(--mint);font-weight:600;padding:0 13px;border-radius:3px}
#rail #case:hover{filter:brightness(1.08)}
#rail #case[aria-expanded=true]{color:var(--mint);background:none;box-shadow:inset 0 0 0 1px currentColor}
#ways{position:absolute;left:50%;transform:translateX(-50%);display:flex;z-index:2;background:var(--view);border:1px solid var(--view-line);border-radius:3px}
#ways button{font-size:clamp(12px,1.02cqw,15px);padding:0 12px;min-height:40px;color:var(--rail)}
#ways button[aria-pressed=true],#lanes button[aria-pressed=true]{color:var(--mint);box-shadow:inset 0 -2px currentColor}
#card{position:absolute;z-index:5;top:0;right:0;bottom:var(--railh);width:var(--dock);display:flex;flex-direction:column;background:var(--card);border-left:1px solid var(--edge);font-size:clamp(14.5px,1.09cqw,17.5px);line-height:1.62;word-break:keep-all;overflow-wrap:break-word}
#card header{display:flex;flex-wrap:wrap;align-items:center;gap:0 8px;padding:5px 8px 0 20px}
#card header strong{font-weight:600;font-size:.93em;flex:1;min-width:0}
#card header #ctag,#page .tag{color:var(--warm);font-size:.82em;white-space:nowrap}#card header #ctag{min-width:0;padding:0 4px;gap:5px}#ctag i{font-style:normal;font-size:.86em;border:1px solid currentColor;border-radius:50%;width:1.45em;height:1.45em;line-height:1.35em;text-align:center}
#card header button{min-width:44px;min-height:44px}#card header #shut{color:var(--soft);font-size:1.05em}
#stages{list-style:none;display:flex;gap:3px;margin:0;padding:0}
#stages li{flex:1;height:3px;background:var(--track)}
#stages li.done{background:var(--mint);opacity:.55}#stages li.now{background:var(--warm)}#stages li:last-child{margin-left:7px}
#lanes{display:flex;order:9;flex:1 0 100%;margin-right:12px;padding-right:12px;box-sizing:border-box;border-bottom:1px solid var(--edge)}
#lanes button{flex:1;font-size:.88em;min-height:42px;padding:0 4px;color:var(--soft);white-space:normal;line-height:1.25}
#talk{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px 20px 10px;scrollbar-width:thin}
#talk.cut{mask-image:linear-gradient(#000 calc(100% - 26px),#0000);-webkit-mask-image:linear-gradient(#000 calc(100% - 26px),#0000)}
#talk .eye{display:flex;flex-wrap:wrap;gap:2px 10px;color:var(--soft);font-size:.82em;line-height:1.5}
#talk .eye b{color:var(--warm);font-weight:600}
#card h2,#page h2{font-size:1.36em;font-weight:600;letter-spacing:-.02em;line-height:1.35;margin:5px 0 9px;color:var(--bright);outline:0}
#page h2{font-size:1.55em;margin:16px 0 10px}
#page h3{font-size:1em;font-weight:600;margin:24px 0 6px;color:var(--sub-head)}
#card p,#page p{margin:9px 0}
#card .dim,#page .dim{color:var(--dim)}
#card blockquote,#page blockquote{margin:9px 0;padding:7px 12px 8px;border-left:2px solid var(--mint);background:var(--quote)}
#card blockquote small,#page blockquote small{display:block;color:var(--dim);font-size:.82em}
#card blockquote.old{border-color:var(--warm)}
#card mark,#page mark{background:var(--mark);color:var(--mark-text);padding:0 2px}
#card dl,#page dl{margin:9px 0;border-top:1px solid var(--edge)}
#card dl div,#page dl div{display:flex;gap:12px;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--edge)}
#card dt,#page dt{color:var(--dim);flex:0 1 auto}#card dd,#page dd{margin:0;text-align:right;font-weight:500}
#page dl.long div{display:block}#page dl.long dd{text-align:left;font-weight:400}
.four{width:100%;border-collapse:collapse;margin:9px 0;font-size:.95em}
.four th,.four td{border-bottom:1px solid var(--edge);padding:0;text-align:center;font-weight:400}
.four thead th{color:var(--dim);font-size:.86em;padding:3px 0}.four tbody th{text-align:left;color:var(--dim);width:36%;padding-right:6px;line-height:1.35}
.four td button{width:100%;min-height:36px;font-size:.93em;white-space:normal;line-height:1.25;padding:2px}
.four .ok{color:var(--mint)}.four .open{color:var(--fire);font-weight:600}.four .wait{color:var(--dim)}
.four .n{color:var(--text)}
.meters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:10px 0}
.meters div{border:1px solid var(--edge);padding:4px 10px;line-height:1.3;display:flex;gap:8px;justify-content:space-between;align-items:center}.meters small{color:var(--dim);font-size:.82em}.meters b{font-weight:600;font-size:1.08em}.meters .short b{color:var(--fire)}
.line{display:flex!important;width:100%;justify-content:space-between!important;text-align:left;gap:12px;border-bottom:1px solid var(--edge);padding:7px 2px;min-height:44px;white-space:normal!important;line-height:1.4;color:var(--lit)}
.line small{color:var(--dim);white-space:nowrap;font-size:.82em}.line .val{white-space:normal;text-align:right;color:var(--text)}
.line em{font-style:normal;color:var(--dim);display:block;font-size:.84em;line-height:1.45}
.line i{font:400 .86em ui-monospace,monospace;color:var(--mint);margin-right:.7em}
.line.pass i{color:var(--mint)}.line.left i{color:var(--fire)}
.ghost{color:var(--dim)!important}
.ask{margin:12px 0 5px;font-weight:500}.ask i{font-style:normal;color:var(--mint);margin-right:.5em}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 4px}
.chips button{border:1px solid var(--pick-line);padding:6px 12px;min-height:44px;white-space:normal;text-align:left;line-height:1.35;border-radius:3px}
.chips button[aria-pressed=true]{border-color:var(--mint);color:var(--mint);background:var(--hover);box-shadow:inset 0 0 0 1px var(--mint)}
.state{border:1px solid var(--warm);padding:8px 13px 9px;margin:9px 0}.state small{display:block;color:var(--dim);font-size:.82em}.state b{font-weight:600;font-size:1.2em;color:var(--warm)}
#card .held{border-left:2px solid var(--warm);padding:6px 12px;color:var(--warm);background:var(--quote)}
#card .hint{color:var(--warm);min-height:1.6em}
#card .lead{font-weight:500}
#acts{flex:none;padding:6px 20px 8px;display:flex;flex-wrap:wrap;gap:7px}
#acts button{min-height:46px;padding:7px 14px;white-space:normal;line-height:1.3;border-radius:3px;font-size:.96em}
#acts .go{flex:1 1 100%;background:var(--mint);color:var(--on);font-weight:600;justify-content:space-between;text-align:left}
#acts .go:hover{filter:brightness(1.08)}#acts .go:after{content:"→"}
#acts .soft{flex:1 1 auto;border:1px solid var(--pick-line);color:var(--task);min-height:44px}
#acts button:disabled{color:var(--dim);border-style:dashed;cursor:default}
#shelf{display:flex;flex-wrap:wrap;gap:0 4px;padding:0 14px 2px;border-top:1px solid var(--edge)}
#shelf button{font-size:.82em;min-height:44px;padding:0 6px;color:var(--lit)}
#card .more2{display:grid;gap:7px;margin:14px 0 4px}#card .more2 button{border:1px solid var(--pick-line);border-radius:3px;min-height:44px;padding:5px 12px;color:var(--task);white-space:normal;line-height:1.35}
#card #basis{color:var(--dim);font-size:.84em;min-height:36px;padding:0;text-decoration:underline;text-underline-offset:4px}
#hear{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
.fresh{list-style:none;margin:8px 0;padding:0}.fresh li{padding:7px 0;border-bottom:1px solid var(--edge);animation:lay .42s both}.fresh small{color:var(--dim);margin-right:.8em;font-variant-numeric:tabular-nums}
@keyframes lay{from{opacity:0;transform:translateY(7px)}}
#talk.turn>*{animation:lay .36s both}
@media(prefers-reduced-motion:reduce){.fresh li,#talk.turn>*{animation:none}}
#leaf{position:absolute;inset:0;z-index:9;background:var(--sheet,#0f1318f5);padding:0 var(--pad) 15px;overflow:auto;overscroll-behavior:contain;backdrop-filter:blur(14px)}
#page{max-width:800px;margin:0 auto 46px;font-size:clamp(14.5px,1.12cqw,18px);line-height:1.7;word-break:keep-all;overflow-wrap:break-word}
#page .way{margin:4px 0;padding:0;list-style:none}#page .way li{position:relative;padding-left:20px}#page .way li:before{content:"";position:absolute;left:4px;top:0;bottom:0;width:1px;background:var(--mint);opacity:.6}#page .way li:after{content:"";position:absolute;left:1px;top:50%;width:7px;height:7px;margin-top:-3px;border-radius:50%;background:var(--mint)}
#page .way li:first-child:before{top:50%}#page .way li:last-child:before{bottom:50%}
#page article{padding:9px 0 10px;border-bottom:1px solid var(--edge)}#page article b{font-weight:600}#page article small{color:var(--dim);margin-left:.8em}#page article p{margin:3px 0 0;color:var(--dim)}
#page table.two{width:100%;border-collapse:collapse;margin:14px 0;table-layout:fixed}#page .two th,#page .two td{text-align:left;font-weight:400;border-bottom:1px solid var(--edge);padding:9px 8px 9px 0;vertical-align:top}#page .two thead th{font-weight:600;color:var(--mint)}#page .two tbody th{color:var(--dim)}
#page .go{background:var(--mint);color:var(--on);font-weight:600;padding:0 18px;min-height:46px;border-radius:3px;margin:16px 0}
#details .clause{margin:8px 0}#details .clause b{font-weight:600}#details .clause small{margin-left:.6em}#details .clause p{margin:1px 0 0;font-size:.92em}
#details button.edge b.been{color:var(--mint)}
@container((max-width:900px) and (aspect-ratio < 1.5)) or (aspect-ratio < 1.05){
 #frame.with #view{right:0;bottom:calc(var(--railh) + var(--tray))}
 #card{left:0;width:auto;top:auto;height:var(--tray);border-left:0;border-top:1px solid var(--edge)}
 #card{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scroll-padding:52px 0 86px}#stages{position:sticky;top:0;z-index:3;background:var(--card-top)}
 #card header{position:sticky;top:3px;z-index:2;flex-wrap:nowrap;min-height:42px;padding:0 4px 0 14px;background:var(--card-top)}#card header button{min-height:42px}
 #card.forked #cname,#card.forked #ctag span{display:none}#lanes{order:0;flex:1 1 auto;margin:0;padding:0;border:0}#lanes button{min-height:42px}
 #talk{flex:1 0 auto;overflow:visible;padding:7px 16px 8px}#talk.cut{mask-image:none;-webkit-mask-image:none}
 #acts{position:sticky;bottom:0;z-index:2;background:var(--card-end);padding:4px 16px 7px;gap:6px}#acts:before{content:"";position:absolute;left:0;right:0;bottom:100%;height:18px;background:linear-gradient(#0000,var(--card-end));pointer-events:none}
 #acts button{min-height:44px;padding:5px 12px}#acts .go{flex:1 1 52%}#acts .soft{flex:1 1 36%}#shelf{flex:none;padding:0 10px}
}
@container(max-width:610px){.cased #rail #trace{display:none}.with .more{display:none!important}#rail #case{min-height:40px}.with #rail .tasks{right:var(--pad)}}
@container(max-height:460px) and (min-width:611px){
 #frame{--dock:clamp(290px,46cqw,430px)}#card{font-size:14px}
 #card{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scroll-padding:52px 0 86px}#stages{position:sticky;top:0;z-index:3;background:var(--card-top)}
 #card header{position:sticky;top:3px;z-index:2;flex-wrap:nowrap;min-height:42px;padding:0 4px 0 14px;background:var(--card-top)}#card header button{min-height:42px}
 #card.forked #cname,#card.forked #ctag span{display:none}#lanes{order:0;flex:1 1 auto;margin:0;padding:0;border:0}#lanes button{min-height:42px}
 #talk{flex:1 0 auto;overflow:visible;padding:7px 16px 8px}#talk.cut{mask-image:none;-webkit-mask-image:none}
 #acts{position:sticky;bottom:0;z-index:2;background:var(--card-end);padding:4px 16px 7px;gap:6px}#acts:before{content:"";position:absolute;left:0;right:0;bottom:100%;height:18px;background:linear-gradient(#0000,var(--card-end));pointer-events:none}
 #acts button{min-height:44px;padding:5px 12px}#acts .go{flex:1 1 52%}#acts .soft{flex:1 1 36%}#shelf{flex:none;padding:0 10px}
 #card header,#card header button,#lanes button{min-height:36px}#acts button,#acts .soft{min-height:38px;padding:3px 10px}
 #acts{flex-wrap:nowrap}#acts .go,#acts .soft{flex:1 1 0;min-width:0;font-size:.9em;line-height:1.2;padding:3px 9px}#acts .go{flex-grow:1.4}.with #rail .more button:not(#case){display:none}
}
#frame.with #trace{display:none}
#glass{transition:opacity .2s}#glass.dim{opacity:.12}
`;
function mount(host,{onState=()=>{},locale='ko'}={}){
 const root=host.attachShadow({mode:'open'}),$=id=>root.getElementById(id);
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 const button=(action,label,attr='')=>'<button type="button" data-go="'+action+'" '+attr+'>'+label+'</button>';
 const icon=(d,solid=false)=>'<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path d="'+d+'" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" fill="'+(solid?'currentColor':'none')+'"/></svg>';
 const ctrl=(act,path)=>button(act,icon(path),'id="'+act+'"');
 root.innerHTML='<style>'+css+'</style><article id="frame"'+(book?' class="cased"':'')+'>'+
  '<div id="view"><canvas id="glass" role="region" tabindex="0"></canvas><span id="access" aria-live="off"></span>'+
  '<div id="inspect" hidden><button data-go="left" id="left">↶</button><button data-go="right" id="right">↷</button>'+
  '<button data-go="out" id="out">−</button><button data-go="in" id="in">＋</button><button id="spread" data-go="spread"></button><button id="follow" data-go="follow"></button></div><div id="neighbors" hidden></div><div id="ways" role="group" hidden></div></div>'+
  '<nav id="rail"><div id="track"><div id="progress"></div><div id="ticks"></div><input id="time" type="range" min="0" max="'+duration+'" step="0.05" value="0"></div>'+
  '<div class="row"><div class="branch"><button data-go="play" id="play"></button>'+ctrl('prev','M6 4V16M15 5L8 10L15 15Z')+ctrl('next','M14 4V16M5 5L12 10L5 15Z')+
  '<span id="clock"></span><select id="speed"><option value=".5">0.5×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2" selected>2×</option></select><button id="reset" data-go="reset"></button></div>'+
  '<div class="branch tasks"><button id="hold" data-go="hold"></button><button id="lift" data-go="lift"></button><button id="align" data-go="align" hidden></button></div><div class="branch more"><button id="all" data-go="all"></button><button id="source" data-go="source"></button><button id="trace" data-go="trace"></button><button id="case" data-go="case" aria-controls="card" hidden></button></div></div></nav>'+
  '<section id="card" role="region" hidden><ol id="stages" aria-hidden="true"></ol><header><strong id="cname"></strong><div id="lanes" role="group" hidden></div><button id="ctag" data-go="sheet:about"></button><button id="shut" data-go="shut">✕</button></header><div id="talk"></div><div id="acts"></div><nav id="shelf"></nav><span id="hear" aria-live="polite"></span></section></article>'+
  '<section id="leaf" role="dialog" aria-modal="true" hidden><div class="zoomhead"><button id="leave" data-go="back"></button><button id="before" data-go="before"></button><small id="ltag"></small></div><div id="page"></div></section>'+
  '<section id="deck" role="dialog" aria-modal="true" hidden><div class="zoomhead"><button id="return" data-go="back"></button><span id="deckTitle"></span></div><div id="tiles"></div></section>'+
  '<section id="proof" role="dialog" aria-modal="true" hidden><div class="zoomhead"><button id="close" data-go="back"></button><div class="switch" id="switch"></div><span id="synthetic"></span></div><div class="expanded"><div id="art"></div><div id="details"></div></div></section>'+
  '<section id="decision" role="dialog" aria-modal="true" hidden><div id="compare"><div class="zoomhead"><button id="done" data-go="back"></button><small id="example"></small></div><h2 id="difference"></h2><div id="record"></div><button id="append" data-go="append"></button><button id="again" data-go="again" hidden></button><p id="status" aria-live="polite"></p></div></section>';
 const glass=$('glass'),ctx=glass.getContext('2d',{alpha:false}),contacts=new Map();
 const stamp=n=>pad(Math.floor(n/60))+':'+pad(Math.floor(n%60));
 const speed=$('speed');
 let picked=false;
 const prompts={
  ko:['인계문에 빠진 조건을 짚어 주세요.','두 곳에 정정본 발송','두 곳의 직접 수령 확인','두 곳에 보내라는 말은 두 기록에 모두 있습니다. 수령 확인을 살펴보세요.'],
  en:['Which condition is missing from the handoff note?','Send the corrected version to both','Confirm direct receipt at both','Both records say to send it to both destinations. Look at the confirmation of receipt.'],
  es:['¿Qué condición falta en el texto del traspaso?','Enviar la versión corregida a ambos destinos','Confirmar la recepción directa en ambos destinos','Los dos registros dicen que se envíe a ambos destinos. Fíjate en la confirmación de recepción.']
 };
 let t,ui,lang='',selected=1,connection='L435',form=0,phase=0,zoomFx=[],corrected=null;
 let playing=!reduce.matches,active=false,overlay='',manual={},gesture=null,flight=null;
 let w=0,h=0,frame=0,last=null,previous=null,clock=0,shot=null,readKey='',review=false,holdFocus=null;
 // came: 근거 창을 열 때 고르고 있던 것 · solved: 방금 빠진 조건을 짚음 · exact: 관람자가 시각을 직접 정함(동작 줄이기에서만 쓴다)
 let came=null,solved=false,exact=false;
 // 답을 묻기 전에는 빠진 말을 그림에서도 짚어 주지 않는다. 정상 경로에는 물을 것이 없다.
 const quiet=()=>!track&&!picked&&(review||card&&!book.has(run(),'find'));
 // 지금 자막이 말하는 부품. 부품을 열었으면 그 부품이다. 근거 단추와 자막이 늘 같은 것을 가리킨다.
 const here=()=>manual.id||spatialStory[segment(clock)].node;
 const goal=()=>flight?flight.to:manual;
 const stirred=()=>{const m=goal(),g=ground();return !!(m.yaw||m.pitch||m.spread||(m.id||0)!==(g.id||0)||(m.open||0)!==(g.open||0)||m.grab||m.match!=null||(m.zoom&&abs(m.zoom-1)>.001))};
 // 시점 단추 줄. 숨길 때 그 안에 있던 초점은 그림으로 옮긴다
 function bar(){
   const off=playing||!!overlay||!!manual.grab||!!trip||!!beam||(shot?.belt||0)>.35||mindOf().bare,box=$('inspect');
   if(off&&box.contains(root.activeElement))glass.focus({preventScroll:true});
   box.hidden=off
 }
 const stateFor=(f,m)=>normal({f,m,n:selected,e:connection});
 function choose(n,id=''){
   selected=n;connection=normal({f:form,m:phase,n,e:id}).e
 }
 function sync(){
   $('play').innerHTML=icon(!playing?'M6 4L16 10L6 16Z':'M5 4H8V16H5ZM12 4H15V16H12Z',true)+(!playing?t.play:t.pause);
   $('play').setAttribute('aria-pressed',String(playing));
   bar();
   $('neighbors').hidden=playing||!!overlay||!manual.id||manual.open<.85||mindOf().bare;
   if(active)onState()
 }
 function updateText(){
   const k=segment(clock);
   $('time').value=String(clock);$('progress').style.width=clock/duration*100+'%';
   $('clock').textContent=stamp(clock)+' / '+stamp(duration);
   const n=here(),moved=stirred();
   const canAlign=clock>=70.7&&clock<=80.5&&!(manual.open>.05||manual.grab);
   const open=!!manual.id&&manual.open>.85;
   const key=[track,card,near(),!!trip,k,n,clock>=68,lang,corrected,manual.spread>.45,open,manual.grab,canAlign,shot?.match>.5,(shot?.belt||0)>.35,playing,quiet(),moved].join('-');
   if(key===readKey)return;readKey=key;offer();
   $('time').setAttribute('aria-valuetext',pad(k+1)+' / 15 · '+stop(k)[0]);
   if(!moved&&root.activeElement===$('follow'))glass.focus({preventScroll:true});
   $('follow').disabled=!moved;
   $('access').textContent=stop(k)[0]+' · '+spoken(k,{quiet:quiet()})+(open?' · '+fn(n).bits.join(' · '):'');
   const tr=(ko,en,es)=>lang==='ko'?ko:lang==='es'?es:en;
   $('hold').textContent=manual.grab?tr('흐름 놓기','Release','Soltar'):tr('흐름 잡기','Grab','Sujetar');
   $('hold').setAttribute('aria-pressed',String(!!manual.grab));
   $('lift').textContent=open?tr('부품 닫기','Close','Cerrar'):tr('부품 열기','Open','Abrir');
   $('lift').setAttribute('aria-pressed',String(open));
   $('align').hidden=!canAlign;
   $('align').textContent=shot?.match>.5?tr('분리','Split','Separar'):tr('겹치기','Align','Unir');
   bar();
   $('neighbors').hidden=playing||!!overlay||!open||mindOf().bare;
   if(open){
    const grouped=new Map();
    for(const e of related(n)){
      const m=e.a===n?e.b:e.a,cur=grouped.get(m)||{to:false,from:false};
      cur[e.a===n?'to':'from']=true;grouped.set(m,cur)
    }
    const label=tr('이어진 부품','Linked parts','Enlaces');
    $('neighbors').setAttribute('aria-label',label);
    $('neighbors').innerHTML='<small>'+label+'</small>'+[...grouped].map(([m,kind])=>{
      const arrow=kind.from?(kind.to?'↔':'←'):'→';
      return button('visit:'+m,'<i>'+arrow+' '+pad(m)+'</i>'+tagOf(m))
    }).join('')
   }
   $('source').textContent=(lang==='ko'?fn(n).name+' 근거':ui.source)+' ↗';
   $('spread').textContent=(manual.spread||0)>.45?ui.fold:ui.open;
   $('trace').textContent=clock>=68?(corrected?ui.fixed:ui.compare):ui.trace;
 }
 function localize(code){
   lang=tongue=Object.hasOwn(texts,code)?code:'ko';t=texts[lang];ui=copy[lang];host.lang=lang;
   host.setAttribute('aria-label',t.title);glass.setAttribute('aria-label',ui.move);glass.setAttribute('aria-describedby','access');
   $('time').setAttribute('aria-label',ui.where);
   $('ticks').innerHTML=beats.slice(1,-1).map(x=>'<i style="left:'+x/duration*100+'%"></i>').join('');
   $('speed').setAttribute('aria-label',t.speed);$('reset').textContent=t.initial;$('hold').title=ui.tip;
   $('all').textContent=ui.all;$('follow').textContent=ui.view;
   $('deckTitle').textContent=ui.deck;
   for(const id of ['prev','next','left','right','out','in']){
     $(id).setAttribute('aria-label',t[id]||ui[id]);$(id).title=t[id]||ui[id]
   }
   for(const id of ['close','return','done'])$(id).textContent='← '+ui.back;
   $('synthetic').textContent=t.caseTag;
   $('deck').setAttribute('aria-label',ui.all);$('proof').setAttribute('aria-label',ui.source);$('decision').setAttribute('aria-label',ui.compare);
   $('switch').innerHTML=t.forms.map((n,i)=>button('form:'+i,n.split(' / ')[0])).join('');
   if(book){
     $('ways').setAttribute('aria-label',talk[lang].path);
     $('ways').innerHTML=talk[lang].paths.map((name,i)=>button('lane:'+i,name)).join('');marked()
   }
   readKey='';deal();sync();updateText();if(overlay)fillPanel();else if(active)paint()
 }
 function compare(){
  $('example').textContent=t.caseTag+' · '+ui.temp;
  const q=prompts[lang];
  if(track){
    $('difference').textContent=word().same;$('append').hidden=$('again').hidden=true;$('status').textContent='';
    $('record').innerHTML='<p><b>'+ui.from+'</b>'+t.facts[0]+'</p><p><b>'+ui.to+'</b>'+t.facts[0].replace(/^요청자　/,'')+'</p><p><b>'+word().kept+'</b><mark>'+ui.phrase+'</mark></p><small>L446</small>';return
  }
  $('difference').textContent=picked?ui.gap:q[0];
  $('record').innerHTML='<p><b>'+ui.from+'</b>'+t.facts[0]+'</p><p><b>'+ui.to+'</b>'+ui.hand+'</p>'+(picked?'<p><b>'+ui.check+'</b><mark>'+ui.phrase+'</mark></p>':'<div class="pick">'+button('answer:0',q[1])+button('answer:1',q[2])+'</div>')+'<small>L446</small>';
  if(corrected){
    const mark=document.createElement('p');
    mark.textContent=ui.action+' · '+corrected[lang];
    $('record').append(mark)
  }
  $('append').textContent=ui.action;$('append').hidden=!!corrected||!picked;
  $('again').textContent='↻ '+ui.again;$('again').hidden=!corrected;
  $('status').textContent=corrected?ui.append:''
 }

 function focusArt(){
  const q=stateFor(form,phase),obj=fn(q.n),edge=told(edges.find(w=>w.id===q.e));
  walked=begun()?book.passed(run()):null;
  $('art').innerHTML=diagram(q,'big');
  zoomFx=motors($('art'));zoomFx.forEach(f=>f(.52));
  Array.from($('switch').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(form===i)));
  const label=(i)=>pad(i)+' '+fn(i).name;
  const jump=i=>button('n:'+i,label(i)+' ↗');
  const links=related(q.n).map(l=>button('wire:'+l.id,fn(l.a).name+' → '+fn(l.b).name+(walked?.has(l.id)?'<b class="been">'+talk[lang].sheet.been+' · '+l.id+' ↗</b>':'<b>'+l.id+' ↗</b>'),'class="edge"')).join('');
  let body='<small class="tone">'+t.caseTag+'　/　'+t.scene[phase]+'</small>';
  if(phase===2){
   body+='<h2>'+fn(edge.a).name+' → '+fn(edge.b).name+'</h2><p>'+edge.why+'</p><h3>'+t.wireTitle+'</h3><p>'+edge.loss+'</p>'+
   '<small>'+edge.id+'</small><div class="pick">'+jump(edge.a)+jump(edge.b)+'</div>'
  }else{
   body+='<h2>'+label(q.n)+'</h2><p>'+obj.action+'</p><small class="pages">'+t.notes+'　/　'+basis()+'</small>'+
    '<div class="pick">'+(phase===1?button('step:0',t.scene[0]):button('step:1',t.open))+button('step:2',t.wire)+'</div>'
  }
  body+='<h3>'+t.all+'</h3><select id="choose" aria-label="'+t.all+'">'+features.slice(1).map((o,i)=>'<option value="'+(i+1)+'"'+(i+1===q.n?' selected':'')+'>'+label(i+1)+'</option>').join('')+
    '</select>'+traces(q.n)+'<h3>'+t.selection+' · '+obj.name+'</h3>'+links+(walked?'<p><small>'+talk[lang].sheet.legend+'</small></p>':'')+'<small>'+t.why+'</small>';
  $('details').innerHTML=body
 }

 function fillPanel(){
   if(overlay==='decision')compare();
   if(overlay==='proof')focusArt();
   if(overlay==='leaf')fillLeaf();
   if(overlay==='deck'){
     walked=begun()?book.passed(run()):null;
     $('tiles').innerHTML=Array.from({length:15},(_,i)=>{
       const f=i%3,m=Math.floor(i/3),name=t.forms[f].split(' / ')[0]+' · '+t.scene[m];
       const art=diagram({f,m,n:selected,e:connection},'d'+i+'-',true);
       return button('plate:'+i,art+'<span>'+name+'</span>','style="--c:'+(m+1)+';--r:'+(f+1)+'" aria-label="'+name+'"')
     }).join('')
   }
 }
 function panel(id){
   if(!overlay){holdFocus=root.activeElement;came=null}
   if(overlay)$(overlay).hidden=true;
   pausedAtPoint();overlay=id;$('frame').inert=true;$(id).hidden=false;sync();
   fillPanel();$(id).scrollTop=0;
   if(!came)came=[selected,connection];
   $({decision:'done',deck:'return',leaf:'leave'}[id]||'close').focus({preventScroll:true})
 }
 // carry: 도면에서 고른 것을 전시로 가져간다. 재생이나 시간 이동으로 닫힐 때에는 가져가지 않는다.
 function back(carry=true){
   if(!overlay)return;
   if(overlay==='leaf'&&under&&carry){under='';leaves=[];$('leaf').hidden=true;overlay='proof';$('proof').hidden=false;focusArt();$('close').focus({preventScroll:true});return}
   under='';
   const from=overlay,changed=came&&(came[0]!==selected||phase===2&&came[1]!==connection);came=null;
   $(overlay).hidden=true;overlay='';$('frame').inert=false;
   if(from==='decision'){
     review=false;
     if(solved&&carry){clock=rests[14];manual={}}
     solved=false
   }
   $('tiles').replaceChildren();$('art').replaceChildren();$('details').replaceChildren();$('page').replaceChildren();zoomFx=[];leaves=[];
   (holdFocus?.isConnected?holdFocus:glass).focus({preventScroll:true});
   if(from==='proof'&&changed&&carry){inspect(selected,phase===2?connection:'');return}
   sync();paint()
 }
 function detail(f,m){
   form=f;phase=m;focusArt();$('proof').scrollTop=0
 }
 function paint(){
   if(!active||overlay||w<1||h<1)return;
   const mind=mindOf(),pose=mind.bare&&!manual.grab&&manual.ribbon==null?{...manual,ribbon:0}:manual;
   shot=drawFilm(ctx,w,h,reduce.matches&&!exact?rests[segment(clock)]:clock,pose,mind,!mind.bare);
   // 두 곳으로 갈라지는 동안에만 경로를 바꾸는 단추를 그림 위에 둔다
   const ways=$('ways'),show=!!book&&!card&&shot.fork>.5;
   if(ways.hidden===show){if(!show&&ways.contains(root.activeElement))glass.focus({preventScroll:true});ways.hidden=!show}
   if(show)ways.style.top=Math.round(max(44,shot.split-58))+'px';
   updateText()
 }
 function fit(){
   if(!active)return;
   const foot=$('rail').offsetHeight+'px';if($('frame').style.getPropertyValue('--railh')!==foot)$('frame').style.setProperty('--railh',foot);
   const r=glass.getBoundingClientRect();w=Math.round(r.width);h=Math.round(r.height);
   if(!w||!h)return;
   const ratio=min(window.devicePixelRatio||1,2,Math.sqrt(2650000/(w*h)));
   glass.width=Math.round(w*ratio);glass.height=Math.round(h*ratio);ctx.setTransform(glass.width/w,0,0,glass.height/h,0,0);
   // 큰 화면에서는 위의 「합성 사례」 글이 내려오므로 시점 단추 줄도 그만큼 내린다
   const head=40*range(min(w/1200,h/665),.82,1.6)+10;$('inspect').style.top=w>=h*1.05&&h>460&&head>54?Math.round(head)+'px':'';
   paint()
 }
 function cancel(){if(frame)cancelAnimationFrame(frame);frame=0;last=null;previous=null}
 function schedule(){
   if(!frame&&active&&!overlay&&!document.hidden&&(playing||flight||trip||beam))frame=requestAnimationFrame(tick)
 }
 // 움직이던 것이 끊기면 끝난 모습으로 세운다(반쯤 열린 채 남지 않게). 곧바로 다른 움직임으로 이어질 때만 moving을 준다.
 function pausedAtPoint(moving=false,own=false){
   playing=false;if(flight&&!moving)manual=flight.to;flight=null;if(!own)settle();cancel();sync()
 }
 function animateTo(target,resume=false){
   if(reduce.matches){manual=target;flight=null;paint()}
   else flight={from:manual,to:target,total:resume?760:520,ms:0};
   schedule()
 }
 function setPaused(p){
   if(p){pausedAtPoint();return}
   if(overlay)back(false);
   if(playing)return;
   settle();playing=true;exact=false;cancel();
   if(Object.keys(manual).length)animateTo({},true);
   sync();schedule()
 }
 function tick(ts){
   frame=0;
   if(!active||document.hidden||overlay||(!playing&&!flight&&!trip&&!beam))return;
   if(last===null)last=ts;
   const delta=min(ts-last,175);
   if(delta<1000/60-1){schedule();return}
   last=ts;
   const going=!!(flight||trip||beam);
   if(flight){
     flight.ms+=delta;
     const u=ease(flight.ms/flight.total),a=flight.from,b=flight.to,d={id:b.id||a.id,wire:b.wire||a.wire};
     for(const name of ['yaw','pitch','zoom','spread','open']){
       const x=name==='zoom'?1:0;
       d[name]=lerp(a[name]??x,b[name]??x,u)
     }
     if(a.id&&b.id&&a.id!==b.id){d.depart=a.id;d.arrival=u;d.open=lerp(.78,1,u)}
     if(a.grab||b.grab||a.ribbon!=null||b.ribbon!=null){
       d.ribbon=lerp(a.ribbon??(a.grab?1:naturalBelt(clock)),b.ribbon??(b.grab?1:naturalBelt(clock)),u);
       if(b.grab&&u>.99)d.grab=true
     }
     if(a.match!=null||b.match!=null)d.match=lerp(a.match??alignment(clock),b.match??alignment(clock),u);
     manual=d;
     if(u===1){manual=b;flight=null}
   }
   // 한 건의 걸음 사이: 전시가 다음 자리로 간다 · 감리의 빛이 달린다
   if(trip){
     trip.ms+=delta;const a=trip;clock=mod(a.from+a.ahead*ease(a.total?a.ms/a.total:1),duration);
     if(a.ms>=a.total){if(a.then){trip=null;a.then()}else arrive()}
   }else if(beam){
     beam.ms+=delta;if(beam.ms>=beam.total){const then=beam.then;beam=null;then()}
   }
   if(going)paint();
   else if(playing){
    clock+=delta*.001*Number(speed.value||2);
    if(quiet()&&clock>=askAt){
     clock=askAt;manual={};paint();panel('decision');return
    }
    if(review&&picked&&clock>=rests[14]){
     clock=rests[14];paint();panel('decision');return
    }
    if(clock>=duration)clock=mod(clock,duration);
    const state=segment(clock);
    if(!reduce.matches||state!==previous)paint();else updateText();
    previous=state
   }
   schedule()
 }
 function seek(v){
   if(overlay)back(false);pausedAtPoint();manual={};clock=range(v,0,duration);review=review&&clock>=41;exact=true;paint()
 }
 function inspect(n,wire=''){
   const {yaw,pitch,spread,zoom}=goal();
   pausedAtPoint(true);choose(n,wire);
   animateTo({yaw,pitch,spread,zoom,id:n,open:1,wire})
 }
 function move(change){pausedAtPoint();manual={...manual,...change};paint()}
 function zoomBy(g){move({zoom:range((manual.zoom||1)*g,.53,1.85)})}
 function startTrace(){
   if(clock>=68){panel('decision');return}
   if(track){if(clock<57)seek(57);setPaused(false);return}
   if(clock<41)seek(41);
   review=true;setPaused(false)
 }
 // ── 한 건 따라가기 ────────────────────────────────────────────────
 // 걸음마다 전시가 그 자리로 가서 멈추고, 옆 칸에서 사람이 정한다. 자동 재생은 이 기록에 아무것도 적지 않는다.
 const KEEP='onduru-one-record-09',MADE=['spec','plan','build'],BACKWARD=['freeze','sort','work','input','power','origin'];
 // 걸음마다 설 자리: 전시의 시각 t, 열어 둘 부품 id. 끝에서는 이번 건이 지난 연결을 한눈에 본다.
 const SPOTS={start:{t:2.4},scope:{t:8.9},make:{t:8.9,id:12},test:{t:8.9,id:13},review:{t:8.9,id:13},hand:{t:13.6},send:{t:23.8},read:{t:33.5},impact:{t:43},query:{t:49.4},trace:{t:55.2},find:{t:72.3},fix:{t:77.8},
  decide:{t:77.8,id:7},use:{t:77.8,id:7},again:{t:77.8,id:7},rev:{t:83.4,flat:true},summary:{t:83.4,flat:true},after:{t:83.4,flat:true},end:{t:.9,flat:true,trail:true}};
 const LIGHT={rev:['L451','L452','L453'],summary:['L445','L446']};
 let runs=[],now=0,card=false,trip=null,beam=null,moving=null,pick={word:-1,point:''},leaves=[],under='',ours=false,since=0; // ours: 마지막으로 누른 것이 칸 안의 단추인가(사파리는 눌러도 초점을 주지 않는다)
 const run=()=>runs[now],begun=()=>!!book&&book.records(run()).length>0;
 const spot=()=>{const k=book.step(run()),p=SPOTS[k];return track&&k==='decide'?{t:49.4,id:7}:track&&k==='use'?{t:60.2,id:7}:p};
 const stance=p=>({...(p.id?{id:p.id,open:1}:{}),...(p.flat?{ribbon:0}:{})});
 // 지금 걸음의 자리에 서 있는가. 시점을 돌린 것은 자리를 떠난 것으로 보지 않는다.
 const near=()=>{if(!card||trip||beam)return false;const p=spot(),m=goal();return abs(clock-p.t)<.3&&(m.id||0)===(p.id||0)&&!m.grab};
 const ground=()=>near()?stance(spot()):{};
 function keep(){try{sessionStorage.setItem(KEEP,JSON.stringify({now,rows:runs.map(s=>[s.path,s.trail])}))}catch{}}
 function recall(){
  runs=[book.fresh()];now=0;
  try{
   const old=JSON.parse(sessionStorage.getItem(KEEP)||'null'),back=(old?.rows||[]).map(([path,trail])=>{
    const s=book.fresh();for(const [way,k,answer] of trail){s.path=way;if(!book.advance(s,k,answer))throw 0}
    s.path=path?1:0;return s
   });
   if(back.length){runs=back;now=back[old.now]?old.now:0}
  }catch{}
  setTrack(run().path)
 }
 // 수신처마다 네 칸의 값. 한 건을 시작했으면 그 기록에서, 아니면 전시의 합성 회신에서 센다.
 function fourOf(j,at){
  const s=run(),W=book.words[lang],who=book.PLACES[j],own=card&&book.has(s,'relay'),sent=true,told=own?book.has(s,'read'):true;
  const got=book.received(own?book.records(s).flatMap(r=>r.direct||[]):book.sample(track)).includes(who),due=at>=(j?track?39.7:39.9:38.4);
  const used=own&&book.records(s).some(r=>r.usage===who);
  return [sent&&at>=30.4?'ok':'wait',sent&&at>=32.2?'ok':'wait',due&&told?(got?'ok':'open'):'wait',used?'ok':'wait'].map((state,i)=>[W.four[i],state])
 }
 const mindOf=()=>{
  if(!book)return {quiet:quiet(),known:picked,mended:!!corrected,passed:filmPath(clock)};
  const s=run(),own=begun();
  return {quiet:quiet(),known:picked||own&&book.has(s,'find'),mended:!!corrected||own&&book.has(s,'fix'),passed:own?book.passed(s):filmPath(clock),four:fourOf,fields:own?n=>book.fields(lang,n,s):null,
   trail:near()&&!!spot().trail,beam:beam&&{list:beam.list,u:clamp(beam.ms/beam.total)},bare:card&&h<470,cap:capOf()}
 };
 // 부품을 열어 둔 걸음과 감리에서는 그림 아래의 글도 그 부품의 말로 바꾼다
 function capOf(){
  if(!near())return null;
  const k=book.step(run()),c=T().cap,id=spot().id||13,text=c[k]||(k==='again'?c.decide:['rev','summary','after'].includes(k)?c.audit:'');
  return text?{title:pad(id)+'    /    '+fn(id).name,text}:null
 }
 // 전시가 그 자리로 간다. 가까우면 필름을 앞으로 돌리고, 멀거나 거꾸로면 잠깐 어두워졌다가 그 앞에서 다시 켠다.
 function travel(to,least=0){
  pausedAtPoint(true,true);trip=beam=null;exact=true;
  const ahead=mod(to.t-clock,duration);
  if(reduce.matches||!active){clock=to.t;manual=stance(to);arrive();return}
  if(ahead<.05||duration-ahead<.05)trip={from:to.t,ahead:0,ms:0,total:least,to};
  else if(ahead<=33){if(goal().id||goal().grab||goal().ribbon!=null)animateTo({});trip={from:clock,ahead,ms:0,total:max(least,range(ahead*330,1100,6200)),to}}
  else{
   glass.classList.add('dim');const lead=min(2.4,to.t);
   trip={from:clock,ahead:0,ms:0,total:230,to,then(){clock=to.t-lead;manual={};glass.classList.remove('dim');trip={from:clock,ahead:lead,ms:0,total:max(least,1300),to}}}
  }
  sync();deal();schedule()
 }
 function arrive(){
  const to=trip?.to||spot();clock=to.t;trip=beam=null;moving=null;glass.classList.remove('dim');
  const rest=stance(to);if(Object.keys(rest).length||Object.keys(goal()).length)animateTo({...rest});
  sync();deal(true);paint()
 }
 // 움직이던 것을 끊으면 다 간 모습으로 세운다
 function settle(){
  if(!trip&&!beam)return;
  const to=(trip||beam).to;trip=beam=flight=null;moving=null;glass.classList.remove('dim');clock=to.t;manual=stance(to);deal(true)
 }
 function write(k,answer){
  const s=run(),from=book.records(s).length;
  if(k==='make')MADE.forEach(x=>book.advance(s,x));
  else if(k==='trace')BACKWARD.forEach(x=>book.advance(s,x));
  else if(!book.advance(s,k,answer))return;
  // 사람이 정하는 일이 아닌 기록(교차 확인 · 과업 대조)은 이어서 적는다
  if(book.mark(s)==='cross')book.advance(s,'cross');
  if(book.mark(s)==='balance')book.advance(s,'balance');
  const added=book.records(s).slice(from).map(r=>r.k);
  pick={word:-1,point:''};keep();
  if(book.held(s)&&added.length===1&&added[0]===book.holdFor(s)){
   // 보류할 때는 단추 줄이 움직이지 않는다. 안내가 들어가 밀리면 본문을 누르기 전의 단추 줄까지로 줄이고 안에서 굴린다
   const top=()=>$('acts').getBoundingClientRect().top,was=top();deal(true);
   if(top()>was){$('talk').style.cssText='flex:none;overflow:auto;height:'+(was-$('talk').getBoundingClientRect().top)+'px';edge()}
   updateText();return
  }
  moving=added;since=performance.now();
  const to=spot(),least=600+added.length*330;
  if(LIGHT[k]&&!reduce.matches){
   pausedAtPoint(true,true);trip=null;clock=83.4;manual={ribbon:0};
   beam={list:LIGHT[k],ms:0,total:k==='rev'?2500:1900,to,then:()=>travel(to,300)};sync();deal();schedule()
  }else travel(to,least)
 }
 const marked=()=>[...$('ways').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(track===i)));
 function lane(i){
  const s=run();if(s.path===i&&track===i)return;
  s.path=i;setTrack(i);marked();keep();readKey='';
  if(card)travel(spot());else{updateText();paint()}
 }
 function openCard(on=true){
  card=on;if(on)review=false;
  $('frame').classList.toggle('with',on);$('card').hidden=!on;readKey='';
  if(!on)settle();
  fit();deal();sync();
  if(on){travel(spot());$('title')?.focus({preventScroll:true})}else $('case').focus({preventScroll:true})
 }

 // 칸에 놓는 조각들
 const T=()=>talk[lang],W=()=>book.words[lang],Q=text=>book.quoteOf[lang](text);
 const para=(text,cls='')=>'<p'+(cls?' class="'+cls+'"':'')+'>'+text+'</p>';
 const quote=(label,text,cls='')=>'<blockquote'+(cls?' class="'+cls+'"':'')+'>'+(label?'<small>'+label+'</small>':'')+text+'</blockquote>';
 const pairs=(list,cls='')=>'<dl'+(cls?' class="'+cls+'"':'')+'>'+list.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl>';
 const line=(act,text,side='',cls='')=>button(act,'<span>'+text+'</span><small>'+side+' ↗</small>','class="line '+cls+'"');
 const entry=(k,label)=>{const r=book.get(run(),k);return r?line('sheet:log:'+k,label||book.title(lang,r),r.time):''};
 const state=v=>({ok:'✓',open:'? '+T().mark.open,wait:'–'})[v];
 function fourTable(){
  const s=run(),w=W(),has=k=>book.has(s,k),got=book.received(book.records(s).flatMap(r=>r.direct||[]));
  const cell=(p,i)=>i<2?[has('relay')?'ok':'wait','log:relay']:i===2?(got.includes(p)?['ok','log:'+(has('rc'+p)?'rc'+p:'late')]:has('read')?['open','blank:'+p]:['wait','']):[has('use'+p)?'ok':'wait',has('use'+p)?'log:use'+p:''];
  return '<table class="four"><thead><tr><td></td>'+book.PLACES.map(p=>'<th scope="col">'+w.who[p]+'</th>').join('')+'</tr></thead><tbody>'+w.four.map((name,i)=>'<tr><th scope="row">'+name+'</th>'+book.PLACES.map(p=>{
   const [v,go]=cell(p,i),told=w.who[p]+' · '+name+' · '+T().mark[v];
   return '<td>'+(go&&v!=='wait'?button('sheet:'+go,state(v),'class="'+v+'" aria-label="'+told+'"'):'<span class="'+v+'" role="img" aria-label="'+told+'">'+state(v)+'</span>')+'</td>'}).join('')+'</tr>').join('')+'</tbody></table>'
 }
 const meters=()=>{const s=run(),sent=book.has(s,'relay')?2:0,n=[sent,sent,book.count(s),book.usage(s)];return '<div class="meters">'+W().totals.map((name,i)=>'<div'+(n[i]<2?' class="short"':'')+'><small>'+name+'</small><b>'+n[i]+'/2</b></div>').join('')+'</div>'};
 function trials(tests){
  const w=W();
  return '<table class="four"><thead><tr><td></td><th scope="col">'+w.expect+'</th>'+(tests?'<th scope="col">'+w.seen+'</th>':'')+'</tr></thead><tbody>'+(tests||book.trial()).map(x=>'<tr><th scope="row" style="width:62%">'+w.fixtures[x.id][0]+'</th><td class="n">'+w.places(x.expected)+'</td>'+(tests?'<td class="'+(x.pass?'ok':'open')+'">'+w.places(x.seen)+(x.pass?' ✓':' !')+'</td>':'')+'</tr>').join('')+'</tbody></table>'
 }
 const verdicts=snap=>snap.checks.map(c=>{const [name,why]=W().checks[c.id];return button('sheet:log:'+c.k,'<span><i aria-hidden="true">'+(c.ok?'✓':'◇')+'</i>'+name+'<em>'+why(c,snap.way)+'</em></span><small>'+(c.ok?T().mark.ok:T().mark.open)+' ↗</small>','class="line '+(c.ok?'pass':'left')+'"')}).join('');
 // 지금 걸음의 글 · 표 · 단추
 function scene(){
  const s=run(),id=book.step(s),t=T(),q=t.step[id],L=book.lines[lang],has=k=>book.has(s,k),acts=[];let title=q.h,html='',human=false;
  const put=(...x)=>{html+=x.join('')},go=(act,label=q.go)=>acts.push([act,label,'go']),soft=(act,label)=>acts.push([act,label,'soft']);
  // 보류한 단추는 누를 수 없는 모습으로 제자리에 남긴다. 사라지면 승인 단추가 그 자리로 내려와, 한 번 더 누를 때 승인까지 적힌다
  const stopAt=(k,label=q.hold,told=q.held)=>{human=k!=='widen';if(has(k))html=para(told,'held')+html;soft(has(k)?'':'do:'+k,label)};
  const whole=quote(W().by.me,Q(L.whole));
  switch(id){
  case 'start':put(whole,para(q.p));go('do:start');soft('retrace',q.alt);break;
  case 'scope':put(whole,pairs(q.rows),para(q.p,'dim'));go('do:scope');stopAt('pause');break;
  case 'make':put(para(q.p),MADE.map(k=>'<div class="line ghost"><span>'+book.words[lang].rec[k][0]+'</span><small>'+t.mark.wait+'</small></div>').join(''));go('do:make');break;
  case 'test':put(para(q.p),trials());go('do:test');break;
  case 'review':{const ok=book.reviewed(s);title=ok?q.h:q.bad;put(para(q.p),trials(book.get(s,'test').tests));if(ok)go('do:review');stopAt('void');break}
  case 'hand':put(whole,para(q.p));go('do:hand');break;
  case 'send':put(quote(W().rec.hand[0],Q(book.body(lang,book.get(s,'hand'),s.path))),pairs(q.rows));go('do:send');stopAt('widen');break;
  case 'read':put('<div class="state"><small>'+q.lead+'</small><b>'+t.result+'</b></div>',para(q.p),fourTable());go('do:read');break;
  case 'impact':put(para(q.p),fourTable(),entry('rca'));go('do:impact');break;
  case 'query':put(pairs(q.rows),para(q.p));go('do:query');break;
  case 'trace':put(pairs(q.rows),entry('query'),para(q.p));go('do:trace');break;
  case 'find':put(para('<i>1</i>'+q.q[0],'ask'),'<div class="chips" id="words" role="group">'+L.chips.map(([text],i)=>button('word:'+i,text,'aria-pressed="'+(pick.word===i)+'"')).join('')+'</div>',quote(W().rec.hand[0],Q(L.short),'old'),
    para('<i>2</i>'+q.q[1],'ask'),'<div class="chips" id="points" role="group">'+Object.entries(q.points).map(([k,name])=>button('point:'+k,name,'aria-pressed="'+(pick.point===k)+'"')).join('')+'</div><p class="hint" id="hint" aria-live="polite"></p>');go('check');break;
  case 'fix':human=true;put(quote(q.keep,Q(L.short),'old'),quote(q.add,Q(L.whole.replace(L.lost,'<mark>'+L.lost+'</mark>'))),para(q.p),pairs(q.rows));go('do:fix');stopAt('stopfix');break;
  case 'decide':case 'again':{
   const d=t.step.decide,yes=book.canAccept(s),again=id==='again';human=true;title=again?q.h:yes?d.h:d.no;
   put(para(yes?d.p:d.pno),pairs([[d.rows[0],d.same],[d.rows[1],d.peer],[d.rows[2],s.path?d.kept:d.mended],[d.rows[3],book.count(s)+'/2'],[d.rows[4],book.usage(s)+'/2 · '+d.apart]]),entry('balance'),again?entry('defer')+entry('late')+entry('reopen'):'');
   if(yes)go('do:'+(again?'laterDecision':'yes'),d.go);
   if(yes)soft('do:'+(again?'laterHold':'defer'),d.defer);else go('do:'+(again?'laterHold':'defer'),d.defer);
   if(!again)stopAt('seat',d.hold,d.held);break}
  case 'use':put(entry(book.verdict(s).k),para(q.p));go('do:used');if(book.allowed(s).includes('skipUse'))soft('do:skipUse',q.alt);break;
  case 'rev':put(meters(),para(q.p));go('do:rev');break;
  case 'summary':put(entry('rev'),para(q.p));go('do:summary');break;
  case 'after':put(entry('summary'),entry('late'),entry('reopen'),entry(book.verdict(s).k),entry('used'),entry('skipUse'),para(q.p));go('do:after');break;
  case 'end':{
   const snap=(book.get(s,'after')||book.get(s,'summary')).snap,how=snap.ok?'ok':book.count(s)<2?'open':book.standing(s)==='yes'?'use':'hold';
   put(para(q[how],'lead'),meters(),para(q.tail[how]),verdicts(snap));go('lane:'+(1-s.path),q.go[s.path?1:0]);
   put('<div class="more2">'+[book.allowed(s).includes('late')&&['do:late',q.late],book.allowed(s).includes('reopen')&&['do:reopen',q.reopen],['sheet:both',t.sheet.both[0]],['sheet:cells',t.sheet.cells[0]],['new',t.sheet.runs[2]]].filter(Boolean).map(([act,label])=>button(act,label)).join('')+'</div>');break}
  }
  const keys=[...new Set((id==='make'?MADE:id==='trace'?BACKWARD:[({read:'read',decide:'balance',again:'balance',use:'used',end:'summary'})[id]||id]).flatMap(k=>book.META[k]?.refs||[]))].filter(k=>sources?.ref[k]);
  if(keys.length)put('<p>'+button('sheet:basis:'+keys.join('+'),t.basis(keys.length)+' ↗','id="basis"')+'</p>');
  return {id,title,html,acts,human}
 }
 function deal(look=false){
  if(!book)return;
  const s=run(),t=T(),open=$('case');
  open.hidden=false;open.textContent=card?t.shut:begun()?t.resume:t.follow;open.setAttribute('aria-expanded',String(card));
  if(!card)return;
  $('talk').style.cssText='';
  const inside=ours||$('card').contains(root.activeElement),step=book.step(s),phase=book.phase(s),w=W();
  $('card').setAttribute('aria-label',t.name);$('card').setAttribute('aria-busy',String(!!(trip||beam||moving)));$('cname').textContent=t.name;$('ctag').innerHTML='<span>'+t.tag+'</span><i aria-hidden="true">?</i>';$('ctag').title=t.shelf.about;$('ctag').setAttribute('aria-label',t.tag+' · '+t.shelf.about);$('shut').setAttribute('aria-label',t.shut);$('shut').title=t.shut;
  $('stages').innerHTML=w.stages.map((_,i)=>'<li class="'+(i<phase||step==='end'?'done':i===phase?'now':'')+'"></li>').join('');
  const forked=book.has(s,'review')||step==='end';
  $('lanes').hidden=!forked;$('card').classList.toggle('forked',forked);$('lanes').setAttribute('aria-label',t.path);
  $('lanes').innerHTML=t.paths.map((name,i)=>button('lane:'+i,name,'aria-pressed="'+(s.path===i)+'"')).join('');
  if(moving){
   $('talk').className='';
   $('talk').innerHTML='<div class="eye"><span>'+t.wrote+'</span></div><ul class="fresh">'+moving.map((k,i)=>{const r=book.get(s,k);return '<li style="animation-delay:'+i*.33+'s"><small>'+r.time+'</small>'+book.title(lang,r)+'</li>'}).join('')+'</ul>';
   $('acts').innerHTML=button('skip',t.skip,'class="soft"');$('hear').textContent=t.wrote+' · '+moving.map(k=>book.title(lang,book.get(s,k))).join(' · ')
  }else{
   const page=scene();
   $('talk').className=look?'turn':'';
   $('talk').innerHTML='<div class="eye"><span>'+(phase<6?pad(phase+1)+' / 06　':'')+w.stages[phase]+'</span>'+(page.human?'<b>'+t.decide+'</b>':'')+'</div><h2 id="title" tabindex="-1">'+page.title+'</h2>'+page.html;
   $('acts').innerHTML=page.acts.map(([act,label,cls])=>button(act,label,'class="'+cls+'"'+(act?'':' disabled'))).join('')+button('place','↩ '+t.here,'class="soft" id="place" hidden');
   if(look){$('talk').scrollTop=$('card').scrollTop=0;$('hear').textContent=page.title}
  }
  const rows=book.records(s);
  $('shelf').innerHTML=button('sheet:rows',t.shelf.rows(rows.length))+button('sheet:docs',t.shelf.docs(rows.filter(r=>r.doc!=null).length))+button('sheet:cells',t.shelf.cells)+button('sheet:both',t.shelf.both);
  if(inside)($('title')||$('acts').querySelector('button'))?.focus({preventScroll:true});
  offer();edge()
 }
 function edge(){const b=$('talk');b.classList.toggle('cut',b.scrollHeight-b.scrollTop-b.clientHeight>6)}
 // 자리를 떠나 있으면 돌아가는 단추를 보인다
 function offer(){const b=$('place');if(b)b.hidden=near()||!!trip||!!beam}
 function choose2(kind,x){
  if(kind==='word')pick.word=Number(x);else pick.point=x;
  for(const [id,want] of [['words','word:'+pick.word],['points','point:'+pick.point]])for(const b of $(id).children)b.setAttribute('aria-pressed',String(b.dataset.go===want));
  $('hint').textContent=''
 }
 function check(){
  const q=T().step.find,chip=book.lines[lang].chips[pick.word];
  const told=!chip||!pick.point?q.both:!chip[1]?q.word:pick.point==='result'?q.late:pick.point==='scope'?q.early:'';
  if(told){$('hint').textContent=told;return}
  write('find',chip[1]+'/'+pick.point)
 }

 // ── 펼쳐 보는 종이: 기록 · 산출물 · 열네 칸 · 비교 · 회차 ──
 const clause=(k,cls='')=>{const r=sources?.ref[k],i=lang==='es'?5:lang==='en'?3:1;return r?'<article class="clause '+cls+'"><b>'+r[i]+'</b><p>'+r[i+1]+'</p></article>':''};
 const clauses=keys=>{const x=keys.map(k=>clause(k)).join('');return x?'<h3>'+T().sheet.why+'</h3>'+x:''};
 const stageName=i=>(i<6?pad(i+1)+'　':'')+W().stages[i];
 function leafOf(key){
  const [kind,x]=key.split(':'),s=run(),t=T(),S=t.sheet,w=W(),get=k=>book.get(s,k),rows=book.records(s);
  switch(kind){
  case 'log':{
   const r=get(x);if(!r)return null;
   const way=book.chain(s,x).slice(1),near=r.prev.filter(k=>!way.includes(k)),next=rows.filter(q=>q.prev.includes(x));
   return [book.title(lang,r),'<span class="tag">'+t.tag+'　·　'+w.by[r.by]+'</span>'+quote('',book.body(lang,r,s.path))+pairs([[S.stage,stageName(r.stage)],[S.no,w.req(r.req)+' · '+w.job],[S.ver,w.ver(r.ver)],[S.time,book.DAY+' '+r.time]])+
    (r.tests?trials(r.tests)+'<h3>'+S.input+'</h3>'+pairs(r.tests.map(q=>[w.fixtures[q.id][0],(q.input.map(a=>[w.who[a.who],w.req(a.req),w.ver(a.ver),a.scope?w.scope:w.none].join(' · ')).join('<br>')||S.noinput)]),'long'):'')+
    (r.snap?verdicts(r.snap):'')+
    (r.doc!=null?'<h3>'+S.how+'</h3>'+(x==='test'?para(w.rec.test[1](r)):entry('test')||para(S.untested,'dim'))+'<h3>'+S.judge+'</h3>'+para(S.owner+' · '+w.state[book.standing(s)])+(book.verdict(s)?entry(book.verdict(s).k):''):'')+
    (way.length?'<h3>'+S.back+'</h3><ul class="way">'+way.map(k=>'<li>'+entry(k)+'</li>').join('')+'</ul>':'')+
    (near.length?'<h3>'+S.near+'</h3>'+near.map(k=>entry(k)).join(''):'')+(next.length?'<h3>'+S.next+'</h3>'+next.map(q=>entry(q.k)).join(''):'')+
    '<p>'+button('part:'+r.fn,pad(r.fn)+' '+fn(r.fn).name+' · '+S.part,'class="line"')+'</p>'+clauses(r.refs)]}
  case 'rows':return [S.rows[0],para(S.rows[1],'dim')+(rows.map((r,i)=>line('sheet:log:'+r.k,'<i>'+pad(i+1)+'</i>'+book.title(lang,r),r.time)).join('')||para(S.before))+'<p></p>'+line('sheet:runs',S.runs[0])];
  case 'docs':return [S.docs[0],para(S.docs[1],'dim')+w.stages.map((_,i)=>{const r=rows.find(q=>q.doc===i)||(i===6?get('summary')||get('rev'):null);
    return '<h3>'+stageName(i)+'</h3>'+(r?entry(r.k):para(w.before,'ghost'))+(sources?line('sheet:stage:'+i,S.rule,''):'')}).join('')];
  case 'stage':{const i=Number(x),q=sources?.steps[i];if(!q)return null;const r=rows.find(a=>a.doc===i),v=q[lang];
   return [stageName(i),pairs([[S.steps.in,v[0]],[S.steps.out,v[1]],[S.steps.human,v[2]],[S.steps.who,v[3]]],'long')+(r?entry(r.k):'')]}
  case 'cells':return [S.cells[0],para(S.cells[1],'dim')+book.cells(lang,s).map(c=>{const g=sources?.ref[c.id],what='<span><i>'+c.id.slice(1)+'</i>'+c.name+(g?'<em>'+g[lang==='es'?6:lang==='en'?4:2]+'</em>':'')+'</span>';
    return c.k?button('sheet:log:'+c.k,what+'<span class="val">'+c.value+' ↗</span>','class="line"'):'<div class="line ghost">'+what+'<small>'+c.value+'</small></div>'}).join('')];
  case 'both':{
   const [a,b]=[0,1].map(path=>({...s,path})),cell=q=>{const has=k=>book.has(q,k),sum=book.get(q,'after')||book.get(q,'summary');
    return [has('hand')?Q(book.body(lang,book.get(q,'hand'),q.path)):w.before,has('result')?t.result:w.before,has('read')?book.count(q)+'/2':w.before,has('fix')?S.added:has('stopfix')?w.state.hold:S.none,has('balance')?w.state[book.standing(q)]:w.before,has('read')?book.usage(q)+'/2':w.before,sum?(sum.snap.ok?S.fine:S.gaps):w.before]},[ka,kb]=[cell(a),cell(b)];
   return [S.both[0],quote(w.by.me,Q(book.lines[lang].whole))+'<table class="two"><thead><tr><td style="width:24%"></td><th scope="col">'+t.paths[0]+'</th><th scope="col">'+t.paths[1]+'</th></tr></thead><tbody>'+S.bothRows.map((name,i)=>'<tr><th scope="row">'+name+'</th><td>'+ka[i]+'</td><td>'+kb[i]+'</td></tr>').join('')+'</tbody></table>'+para(S.both[1],'dim')]}
  case 'runs':return [S.runs[0],para(S.runs[1],'dim')+runs.map((q,i)=>line('run:'+i,S.runs[3](pad(i+1),t.paths[q.path],book.records(q).length),i===now?S.runs[4]:'')).join('')+button('new',S.runs[2],'class="go"')];
  case 'blank':return [S.blank[0],para(S.blank[1])+para(S.blank[2])+(get('query')?entry('query'):'')+(get('relay')?entry('relay'):'')];
  case 'basis':return [S.basis,x.split('+').map(k=>clause(k)).join('')];
  case 'about':return [S.about[0],S.about.slice(1).map(q=>para(q)).join('')+(sources?.about[lang]||[]).map(q=>para(q)).join('')];
  default:return null
  }
 }
 function leaf(key,back=false){
  const page=leafOf(key);if(!page)return;
  if(!back)leaves.push(key);
  if(overlay!=='leaf'){under=overlay==='proof'?'proof':'';panel('leaf')}else fillLeaf();
  $('leaf').scrollTop=0;$('leafTitle').focus({preventScroll:true})
 }
 function fillLeaf(){
  const page=leafOf(leaves.at(-1));if(!page){back();return}
  $('leave').textContent='← '+ui.back;$('before').textContent=T().sheet.prev;$('before').hidden=leaves.length<2;$('ltag').textContent=T().tag;$('leaf').setAttribute('aria-label',page[0]);
  $('page').innerHTML='<h2 id="leafTitle" tabindex="-1">'+page[0]+'</h2>'+page[1]
 }
 // 도면과 근거 창: 이번 건이 그 부품에 남긴 기록과 근거 조항
 function traces(n){
  if(!book)return '';
  const S=T().sheet,made=book.records(run()).filter(r=>r.fn===n).map(r=>entry(r.k)).join(''),why=(sources?.parts[n]||[]).map(k=>clause(k)).join('');
  return (made?'<h3>'+S.made+'</h3>'+made:'')+(begun()&&n===12?line('sheet:docs',S.docs[0])+line('sheet:cells',S.cells[0]):'')+(begun()&&n===13&&book.has(run(),'summary')?line('sheet:log:summary',T().step.end.h):'')+(why?'<h3>'+S.clauses+'</h3>'+why:'')
 }

 function jump(act){
  const [kind,x]=act.split(':'),i=Number(x),s=shot?.s;
  switch(kind){
   case 'case':openCard(!card);break;
   case 'shut':openCard(false);break;
   case 'do':write(x);break;
   case 'retrace':openCard(false);startTrace();break;
   case 'lane':moving=null;lane(i);break;
   case 'word':case 'point':choose2(kind,x);break;
   case 'check':check();break;
   case 'place':travel(spot());break;
   case 'skip':if(performance.now()-since>400){settle();paint()}break; // 으뜸 단추를 두 번 누른 것이 건너뛰기가 되지 않게
   case 'sheet':leaf(act.slice(6));break;
   case 'before':leaves.pop();leaf(leaves.at(-1),true);break;
   case 'part':back(false);inspect(i);break;
   // 처음(film)은 전시만 앞으로 돌린다. 새 회차는 기록을 새로 시작하고 앞의 회차를 남긴다
   case 'run':case 'new':
    if(kind==='new')runs.push(book.fresh());
    now=kind==='new'?runs.length-1:i;setTrack(run().path);pick={word:-1,point:''};moving=null;keep();back(false);localize(lang);openCard(true);break;
   case 'play':setPaused(playing);break;
   case 'prev':case 'next':seek(rests[mod(segment(clock)+(kind==='next'?1:-1),15)]);break;
   case 'reset':speed.value='2';picked=solved=review=false;corrected=null;seek(0);if(!reduce.matches)setPaused(false);break;
   case 'left':case 'right':move({yaw:(manual.yaw||0)+(kind==='left'?-15:15)});break;
   case 'out':case 'in':zoomBy(kind==='in'?1.18:1/1.18);break;
   case 'spread':{const m=goal();pausedAtPoint(true);animateTo({...m,spread:m.spread>.45?0:1});break}
   case 'follow':pausedAtPoint(true);animateTo(ground());break;
   case 'trace':startTrace();break;
   case 'hold':
    {const held=goal().grab;pausedAtPoint(true);
    if(held){manual={...manual,grab:false,ribbon:manual.ribbon??1};animateTo({ribbon:0})}
    else animateTo({grab:true,ribbon:1});
    break}
   case 'lift':
    if(goal().open>.85){pausedAtPoint(true);animateTo({})}else inspect(here());
    break;
   case 'visit':
    if(nodes.includes(i)&&related(manual.id).some(e=>e.a===i||e.b===i)){inspect(i);glass.focus({preventScroll:true})}
    break;
   case 'align':
    pausedAtPoint(true);animateTo({match:shot.match>.5?0:1,ribbon:0});break;
   case 'source':
    choose(here(),manual.wire);
    form=s?.rise>.55?1:s?.net>.55?2:0;phase=manual.wire?2:1;panel('proof');break;
   case 'all':choose(here());panel('deck');break;
   case 'plate':form=i%3;phase=Math.floor(i/3);panel('proof');break;
   case 'back':back();break;
   case 'form':detail(i,phase);break;
   case 'step':detail(form,i);break;
   case 'wire':{
    const e=edges.find(e=>e.id===x);if(!e)return;
    choose([e.a,e.b].includes(selected)?selected:e.a,x);detail(form,2);break
   }
   case 'center':case 'n':case 'refs':
    choose(kind==='n'?i:selected);detail(form,1);
    if(kind==='refs'){ // 「근거 펼치기」를 누르면 근거를 적은 줄을 짚어 준다
     const row=$('details').querySelector('.pages');row.classList.add('lit');row.tabIndex=-1;row.focus({preventScroll:true});row.scrollIntoView({block:'nearest'})
    }break;
   case 'answer':
    if(overlay!=='decision'||picked)return;
    if(i===1){picked=solved=true;compare();$('append').focus()}
    else $('status').textContent=prompts[lang][3];
    break;
   case 'append':
    if(overlay==='decision'&&picked&&!corrected){
      corrected=Object.fromEntries(Object.entries(copy).map(([code,a])=>[code,a.hand+' '+a.phrase]));
      compare();$('done').focus()
    }
    break;
   case 'again': // 다시 되짚기: 고른 답과 정정을 지우고 41초부터 다시 묻는다
    picked=solved=false;corrected=null;back(false);seek(41);review=true;setPaused(false)
  }
 }


 root.addEventListener('click',e=>{
   const b=e.target.closest('[data-go]');if(!b)return;
   ours=$('card').contains(b)&&b.id!=='shut';
   jump(b.dataset.go);
   // 창 안을 새로 그리면 누른 단추가 사라진다. 초점을 창 안에 두어 Esc와 Tab이 이어지게 한다.
   if(overlay&&!$(overlay).contains(root.activeElement)){
     const seat=overlay==='proof'?$('details').querySelector('h2'):$({deck:'return',leaf:'leafTitle'}[overlay]||'done');
     if(overlay==='proof')seat.tabIndex=-1;seat.focus({preventScroll:true})
   }
 });
 // 단추를 눌러도 초점이 가지 않는 브라우저(사파리)에서는 글쇠가 창 밖으로 간다. 열린 창이 있으면 여기서 받는다.
 document.addEventListener('keydown',e=>{
   if(!active||!overlay||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||root.activeElement)return;
   if(document.querySelector('#works')?.getAttribute('aria-expanded')==='true')return;
   if(e.key==='Escape'){e.preventDefault();back()}
   else if(e.key==='Tab'){e.preventDefault();$({decision:'done',deck:'return',leaf:'leave'}[overlay]||'close').focus()}
 });
 $('time').addEventListener('input',e=>seek(Number(e.target.value)));
 root.addEventListener('change',e=>{
   if(e.target.id==='choose'){choose(+e.target.value);detail(form,1);$('choose').focus({preventScroll:true})}
 });
 root.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.key==='Escape'){
     if(overlay)back();else jump('follow');e.preventDefault();return
   }
   if(overlay&&e.key==='Tab'){
    const items=[...$(overlay).querySelectorAll('button,select,[tabindex="0"]')].filter(k=>!k.hidden);
    if(e.shiftKey&&root.activeElement===items[0]){items.at(-1).focus();e.preventDefault()}
    else if(!e.shiftKey&&root.activeElement===items.at(-1)){items[0].focus();e.preventDefault()}
    return
   }
   if(['SELECT','INPUT'].includes(e.target.tagName))return;
   const g=e.target.closest('svg [data-go]');
   if(g&&['Enter',' '].includes(e.key)){
     e.preventDefault();jump(g.dataset.go);
     const next=Array.from($('art').querySelectorAll('[data-go]')).find(b=>b.dataset.go===g.dataset.go);
     (next||$('close')).focus({preventScroll:true});return
   }
   if(overlay||e.target.closest('#card,#ways'))return;
   if(manual.grab&&['ArrowLeft','ArrowRight'].includes(e.key)&&(e.target===glass||e.target===$('hold'))){
      e.preventDefault();scrub(clock+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?5:.5));return
    }
   if(e.target===glass){
    const map={ArrowLeft:'left',ArrowRight:'right','-':'out','+':'in','=':'in',Enter:'source',' ':'play'};
    if(map[e.key]){e.preventDefault();jump(map[e.key]);return}
    if(['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();move({pitch:range((manual.pitch||0)+(e.key==='ArrowUp'?8:-8),-65,61)});return
    }
   }
   if(['PageUp','PageDown','Home','ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();jump(e.key==='Home'?'reset':['PageUp','ArrowLeft'].includes(e.key)?'prev':'next')
   }
 });
 function getPoint(e){const box=glass.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]}
 function hit(p){
   if(!shot)return {};
   const within=q=>p[0]>=q.x&&p[0]<=q.x+q.width&&p[1]>=q.y&&p[1]<=q.y+q.height;
   if(shot.belt>.45&&p[0]>=w*.035&&p[0]<=w*.97){
    const x=arcTime(p[0],w),dy=p[1]-timeArc(w,h,x)[1];
    if(dy<28&&dy>-max(48,min(110,h*.16),slim(w,h)?112:0))return {arc:x}
   }
   for(const pane of shot.panes)if(within(pane))return {pane};
   if(shot.lookupFade>.65&&gap(p,shot.head)<range(w*.022,16,30))return {bead:true,n:shot.s.focus};
   for(const q of shot.tiles){
    if(p[0]>=q.x&&p[0]<q.x+q.width&&p[1]>=q.y&&p[1]<q.y+q.height)return {n:q.n,label:true,blank:q.blank}
   }
   let closest=1,found={};
   for(const q of shot.canvasTargets){
    const d=gap(p,q.p)/q.r;
    if(d<closest){closest=d;found={n:q.n}}
   }
   if(found.n)return found;
   let md=9;
   for(const e of shot.wires)for(let i=1;i<e.route.length;i++){
    const a=e.route[i-1],b=e.route[i];if(min(a[2],b[2])<72)continue;
    const dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1));
    const distance=gap(p,lerp2(a,b,u));
    if(distance<md){md=distance;found={wire:e.id}}
   }
   return found
 }
 function releaseAll(){
  const ids=Array.from(contacts.keys());contacts.clear();
  if(gesture?.mode==='pull'||gesture?.mode==='match')manual=gesture.start; // 끌다가 끊기면 끌기 전으로
  gesture=null;
  for(const id of ids)try{glass.releasePointerCapture(id)}catch{}
  glass.classList.remove('drag')
 }
 const pinchGap=()=>gap(...Array.from(contacts.values()));
 function scrub(time){
  if(playing||flight)pausedAtPoint();clock=range(time,0,duration);review=review&&clock>=41;exact=true;
  manual={grab:true,ribbon:1};paint()
 }
 function startGesture(p,multi=false){
  const item=multi?{}:hit(p),wasPlaying=playing;pausedAtPoint();
  gesture={p,item,wasPlaying,time:clock,alignment:manual.match??shot.match,moved:multi,start:{...manual},distance:multi&&contacts.size>1?pinchGap():0};
  if(gesture.item.arc!=null){gesture.mode='arc';scrub(gesture.item.arc)}
 }
 glass.addEventListener('pointerdown',e=>{
   if(e.button!==0||overlay||contacts.size>1)return;
   e.preventDefault();ours=false;glass.focus({preventScroll:true});const p=getPoint(e);contacts.set(e.pointerId,p);
   try{glass.setPointerCapture(e.pointerId)}catch{}
   startGesture(p,contacts.size===2);glass.classList.add('drag')
 });
 glass.addEventListener('pointermove',e=>{
   const p=getPoint(e);
   if(!contacts.has(e.pointerId)){
    if(!contacts.size&&e.pointerType==='mouse'){
     const item=hit(p);glass.classList.toggle('target',!!(item.n||item.wire||item.arc!=null||item.pane));
     glass.title=item.arc!=null||item.bead?word().scrub:item.pane?word().match:item.n?fn(item.n).name:item.wire||''
    }
    return
   }
   contacts.set(e.pointerId,p);
   const g=gesture,o=g.start;
   if(contacts.size===2){
    const d=pinchGap();move({zoom:range((o.zoom||1)*(d+170)/(g.distance+170),.53,1.85),spread:clamp((o.spread||0)+(d-g.distance)/180)});return
   }
   const dx=p[0]-g.p[0],dy=p[1]-g.p[1];
   if(!g.moved&&hypot(dx,dy)<6)return;
   g.moved=true;
   if(!g.mode)g.mode=g.item.pane?'match':g.item.n&&abs(dy)>abs(dx)*1.25?'pull':g.item.bead?'bead':'orbit';
   if(g.mode==='arc'){scrub(arcTime(p[0],w));return}
   if(g.mode==='bead'){scrub(g.time+dx*duration/(w*.872));return}
   if(g.mode==='match'){
    const pane=g.item.pane,delta=dx*pane.dx+dy*pane.dy;
    const shift=pane.sign?delta*pane.sign:abs(delta);
    move({match:clamp(g.alignment-shift/pane.far),grab:false,ribbon:0});return
   }
   if(g.mode==='pull'){
    move({id:g.item.n,grab:false,wire:'',open:clamp((o.id===g.item.n?o.open||0:0)-dy/110)})
   }else move({yaw:(o.yaw||0)+dx*208/max(520,w),pitch:range((o.pitch||0)-dy*86/max(h,350),-65,65)})
 });
 function drop(e){
   if(!contacts.has(e.pointerId))return;
   const g=gesture;contacts.delete(e.pointerId);
   try{glass.releasePointerCapture(e.pointerId)}catch{}
   if(contacts.size){startGesture(contacts.values().next().value,true);return}
   gesture=null;glass.classList.remove('drag');
   if(e.type!=='pointerup'){
    if(g.mode==='pull'||g.mode==='match'){manual=g.start;paint()}return
   }
   if(g.mode==='arc')return;
   if(g.mode==='match'){animateTo({match:manual.match>.52?1:0,ribbon:0});return}
   if(g.moved){
    if(g.mode==='pull')animateTo(manual.open>.26?{...manual,open:1}:{...manual,id:0,open:0});
    return
   }
   const item=g.item;
   if(item.pane){jump('align');return}
   if(item.bead){jump('hold');return}
   if(item.n){
    if(item.blank&&book)leaf('blank:'+item.blank); // 빈칸을 누르면 근거가 없다는 것을 보인다
    else if(item.label||manual.id===item.n){choose(item.n);phase=1;form=shot.s.net>.5?2:shot.s.rise>.5?1:0;panel('proof')}
    else inspect(item.n)
   }else if(item.wire){
    const e=edges.find(q=>q.id===item.wire);
    choose(e.a,item.wire);form=2;phase=2;panel('proof')
   }else if(!g.wasPlaying)setPaused(false)
 }
 for(const key of ['pointerup','pointercancel','lostpointercapture'])glass.addEventListener(key,drop);
 glass.addEventListener('wheel',e=>{
   if(e.metaKey||e.ctrlKey)return;
   e.preventDefault();zoomBy(Math.exp(-range(e.deltaY*(e.deltaMode?10:1),-120,120)*.0017))
 },{passive:false});
 document.addEventListener('visibilitychange',()=>{cancel();releaseAll();schedule()});
 reduce.addEventListener('change',()=>{if(reduce.matches)pausedAtPoint();paint()});
 {const eye=new ResizeObserver(fit);eye.observe(host);eye.observe($('view'));const rim=new ResizeObserver(edge);rim.observe($('talk'));$('talk').addEventListener('scroll',edge,{passive:true})}
 function play(code){active=true;host.hidden=false;localize(code);fit();schedule();sync()}
 function hide(){active=false;host.hidden=true;cancel();releaseAll()}
 // 사이트의 바탕이 바뀌면(밤 · 새벽 · 종이) 전시도 같은 바탕으로 다시 그린다.
 function dress(){
   // 사이트는 바탕이 그대로여도 1분마다 알린다. 달라진 것이 없으면 열린 창을 다시 쓰지 않는다(초점과 도움말이 지워지지 않게)
   const was=host.dataset.skin?skin.light+','+skin.ground:'';readSkin();
   if(was===skin.light+','+skin.ground){if(!overlay)paint();return}
   host.dataset.skin=skin.light?'paper':'night';
   host.style.setProperty('--ground',wash(1));host.style.setProperty('--clear',wash(0));host.style.setProperty('--sheet',wash(.97));
   if(overlay==='proof'){$('art').innerHTML=diagram(stateFor(form,phase),'big');zoomFx=motors($('art'));zoomFx.forEach(f=>f(.52))}
   else if(overlay==='deck')fillPanel();else if(!overlay)paint()
 }
 new MutationObserver(dress).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 document.addEventListener('onduru:sky',dress);
 lettering=getComputedStyle(host).getPropertyValue('--label').trim()||'sans-serif';
 // 글꼴이 늦게 도착하면 폭을 다시 재고 다시 그린다
 document.fonts?.addEventListener?.('loadingdone',()=>{widths.clear();if(active&&!overlay)paint()});
 if(book)recall();
 localize(locale);dress();
 // Named scenes let the local study notes open the same live exhibit.
 function example(name){
   const sample={flow:[42.5,{grab:true,ribbon:1}],lift:[43,{id:6,open:1}],fork:[43,{}],trace:[62.6,{}],compare:[72.3,{match:0}],gap:[77.8,{match:1}],origin:[.9,{}]};
   if(!Object.hasOwn(sample,name))return;
   const [at,settings]=sample[name];
   seek(at);manual=settings;readKey='';paint();sync()
 }
 return {play,hide,setLocale:localize,setPaused,example,isPlaying:()=>active&&playing,next:()=>jump('next'),prev:()=>jump('prev')};
}
window.OnduruPlates={mount};
})();
