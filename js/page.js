'use strict';
const icon=(name='arrow',cls='ne')=>`<svg class="${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
const join=(list,fn)=>list.map(fn).join('');
const heading=(english,ko)=>`<div class="kicker reveal"><span>${icon('spark','mark')}${english}</span><i></i>${ko}</div>`;
const prose=items=>join(items,([heading,p])=>`<div class="paragraph reveal"><h4>${heading}</h4><p>${p}</p></div>`);
const strengths=[
 ['Python · 모델 설계','가장 자신 있는 언어는 Python입니다. 광주 소음 취약지도 프로젝트에서는 팀원들과 함께 소음 예측 모델을 설계했습니다.',
  '<path d="M4 3v25h25M8 23l6-9 6 3 8-11"/><circle cx="14" cy="14" r="2"/><circle cx="20" cy="17" r="2"/><circle cx="28" cy="6" r="2"/>'],
 ['대시보드 개발','지도에서 시간대와 구역을 고르면 예상 소음과 주변 시설을 함께 볼 수 있도록 화면을 구성했습니다.',
  '<rect x="3" y="5" width="26" height="22" rx="1.5"/><path d="M3 11h26M12 11v16M16 22v-4m4 4v-7m4 7v-5"/>'],
 ['소통과 의견 조율','대시보드에 어떤 기능이 필요할지 팀원들과 의논하며 화면을 어떻게 바꿀지 함께 정했습니다.',
  '<path d="M2 5h19v13H11l-5 4v-4H2zM25 11h5v13h-4v4l-6-4h-7v-2M7 10h9m-9 4h6"/>']
];
const about=`<section id="about" class="light block" aria-label="자기소개">
 ${heading('PROFILE','자기소개')}
 <h2 class="manifesto" id="quote"><span class="reveal">조용한</span> <span class="reveal">호기심</span></h2>
 <section class="strengths" aria-labelledby="strengthLabel">
 <h3 id="strengthLabel" class="reveal">핵심 역량</h3>
 <div class="abilities">${join(strengths,([title,example,art])=>`<article class="ability reveal"><h4><svg viewBox="0 0 32 32" aria-hidden="true">${art}</svg>${title}</h4><p>${example}</p></article>`)}</div>
 </section>
 <div class="columns">
 <div class="identity reveal">
 <p class="tagline">인공지능융합학과　/　김태현</p>
 <h3>ISFP-T <span>모험가</span></h3>
 <dl>${join(traits,([title,value])=>`<div><dt>${title}</dt><dd><i style="--value:${value}%"></i>${value}%</dd></div>`)}</dl>
 </div>
 <div class="profileText">${join(profileText,([label,...items])=>`<article class="bio"><span class="reveal">${label}</span>${join(items,([title,detail])=>`<h3 class="reveal">${title}</h3><p class="reveal">${detail}</p>`)}</article>`)}</div>
 </div></section>`;
function courseList(year){
 const term=coursework[year];
 if(!term)return '';
 const group=(title,items)=>`<section class="courses" aria-label="${title}">
 <h4 class="reveal">${title}</h4>
 <dl>${join(items,([name,lesson])=>`<div class="reveal"><dt>${name}</dt><dd>${lesson}</dd></div>`)}</dl>
 </section>`;
 return group(term.label+' 주요 수강 과목',term.classes)+(term.training?group('교육 이수 내역',term.training):'')
}
const journey=`<section id="journey" class="block" aria-label="대학생활">
 ${heading('JOURNEY','대학생활')}
 <div class="journeyGrid">
 <div class="stage">
 <div id="plates" aria-hidden="true">${join(moments,([,scene],i)=>`<div class="plate ${i?'':'current'}">${lineStudy(scene)}</div>`)}</div>
 <nav class="tracks" aria-label="연도 선택">${join(years,(year,i)=>`<a href="#year${i}" ${i?'':'aria-current="step"'}>${year}</a>`)}</nav>
 </div>
 <div class="events">${join(moments,([year,scene,label,t,...story],i)=>`<article class="event" id="year${i}">
 <div class="slice">
 <p class="stamp reveal">${year} <span>${label}</span></p>
 <div class="mobileArt">${lineStudy(scene)}</div>
 <h3 class="reveal">${t}</h3>${join(story,p=>`<p class="reveal">${p}</p>`)}
 ${courseList(year)}</div>
 </article>`)}</div></div></section>`;
const experiment=`<div class="experiment">
 <div class="switch"><strong>소음 취약지도</strong><div role="group" aria-label="시간대 선택"><button data-time="0">낮</button><button data-time="split">비교</button><button data-time="1">밤</button></div></div>
 ${mapMarkup()}<div class="legend">낮은 취약도<i></i>높은 취약도</div>
 <div class="compare" aria-live="polite"></div>
 <small>2026년 2분기 예측 데이터를 바탕으로 광주의 학교 주변과 주택가를 한 곳씩 골라 비교했습니다.</small>
 </div>`;
const gallery=`<div class="gallery">
 <figure class="reveal"><div class="art"><img class="parallax" src="assets/images/tag.webp" alt="제주에서 받은 해커톤 참가 명찰" loading="lazy"></div><figcaption>제주 해커톤 참가 명찰</figcaption></figure>
 <figure class="reveal"><img width="1370" height="771" src="assets/images/screen.webp" alt="해커톤에서 발표한 지도 화면" loading="lazy"><figcaption>호남IS해커톤 발표 자료</figcaption></figure>
 <figure class="reveal"><img width="1050" height="1400" src="assets/images/hall.webp" alt="ICT 빌드업 캠프 최종평가 현장" loading="lazy"><figcaption>ICT 빌드업 캠프 최종평가</figcaption></figure>
 </div>`;
const pictures=[`<div class="art robotDemo" role="img" aria-label="로봇팔이 재료 상자를 집어 작업대 반대편으로 옮기는 모습">${lineStudy('robot')}</div>`,experiment];
const work=`<section id="work" class="light block" aria-labelledby="workTitle">
 ${heading('SELECTED WORK','프로젝트')}
 <h2 id="workTitle" class="display reveal">PROJECTS${icon('spark','mark')}</h2>
 ${join(projects,({type,when,title,intro,tags,notes},i)=>`<article class="project">
 <div class="caseBody">
 <div class="visual${i?' reveal':''}">${pictures[i]}</div>
 <div class="caption reveal"><div class="micro">${type}</div><p class="when">${when}</p>
 <h3>${title}</h3><p>${intro}</p>${tags?`<p class="tags">${tags}</p>`:''}</div>
 <div class="notes">${prose(notes)}</div>
 </div>
 ${i===1?gallery:''}</article>`)}
 </section>`;
const studyIcons=[
 '<path d="M2 16Q16-4 30 16Q16 36 2 16Z"/><circle cx="16" cy="16" r="5"/>',
 '<path d="M18 2 5 18h10l-1 12 13-17H17z"/>',
 '<path d="M2 16h28M6 13a10 10 0 0 1 20 0M7 20h18M10 24h12M14 28h4"/>'
];
function studyChart({name,counts,result,note},index){
 const total=counts.reduce((sum,[,n])=>sum+n,0);
 const peak=Math.max(...counts.map(([,n])=>n));
 return `<article class="studyChart reveal">
 <header><h4><svg viewBox="0 0 32 32" aria-hidden="true">${studyIcons[index]}</svg>${name}</h4><span>응답 ${total}개</span></header>
 <dl>${join(counts,([type,n])=>`<div${n===peak?' class="peak"':''}>
  <dt>${type}</dt>
  <dd><span class="responseBar" aria-hidden="true">${'<i></i>'.repeat(n)}</span><span class="responseCount">${n}개</span></dd>
 </div>`)}</dl>
 <div class="studyOutcome"><h5>${icon('arrow','resultArrow')}${result}</h5><p>${note}</p></div>
 </article>`
}
const study=`<section id="study" class="block" aria-labelledby="studyTitle">
 ${heading('STUDY','<h2 id="studyTitle">공부법</h2>')}
 <div class="columns">
 <div class="studyLead reveal"><h3>학습 스타일</h3>
 <p>처음 배우는 내용은 그림이나 예시를 보면서 직접 따라 해 볼 때 가장 잘 이해됩니다. 실습을 마치고 나면 제가 어떤 과정을 거쳐 답을 찾았는지 혼자 되짚어 봅니다.</p>
 <svg id="voice" viewBox="0 0 520 128" aria-hidden="true"></svg></div>
 <div class="studyNotes">${join(studyNotes,([title,detail])=>`<article class="reveal"><h3>${title}</h3><p>${detail}</p></article>`)}</div>
 </div>
 <section class="studyResults" aria-labelledby="resultsTitle">
 <h3 id="resultsTitle" class="reveal">학습 스타일 진단 결과</h3>
 <div class="studyCharts" style="--max-count:${Math.max(...studyResults.flatMap(group=>group.counts.map(([,n])=>n)))}">${join(studyResults,studyChart)}</div>
 </section></section>`;
const reviewColumns=['역량','돌아본 경험','깨달은 점과 실천 계획'];
const skills=`<section id="skills" class="light block" aria-labelledby="reviewTitle">
 ${heading('ASSESSMENT','<h2 id="reviewTitle">평생학습역량 자기평가</h2>')}
 <p class="reviewIntro reveal">${reviewIntro}</p>
 <div class="reviewLabels reveal" aria-hidden="true">${join(reviewColumns,label=>`<span>${label}</span>`)}</div>
 ${join(competencies,([name,experience,insight,plan])=>`<article class="skill reveal">
 <h3>${name}</h3>
 <div><span>${reviewColumns[1]}</span><p>${experience}</p></div>
 <div><span>${reviewColumns[2]}</span><p><strong>${insight}</strong>${plan}</p></div>
 </article>`)}
 </section>`;
const aiCopy=`<h2 class="reveal">OpenAI Codex</h2>${prose([
 ['자료 정리','강의 자료와 수업 중 작성한 글, 팀 보고서의 주요 내용 정리'],
 ['글 초안 작성','대학 생활과 공부 습관을 바탕으로 자기소개와 활동 소감, 학습 계획 초안 작성'],
 ['시각화와 웹 제작','흑백 디자인과 3D 애니메이션 제작, 소음 지도 시각화, PC와 모바일 화면 점검']
])}`;
const phaseBody=body=>Array.isArray(body)
 ?join(body,([name,schedule,goal])=>`<div class="paragraph"><h4>${name}</h4><small>${schedule}</small><p>${goal}</p></div>`)
 :`<p>${body}</p>`;
const future=`<section id="future" class="block" aria-label="학습 로드맵">
 ${heading('ROADMAP','학습 로드맵')}
 <div class="columns">
 <div class="ambition reveal"><h2 class="sectionTitle">네트워크<br>엔지니어의 꿈</h2>
 <p>저는 AI로 일하는 방식이 달라져도 현장에서 필요한 네트워크 엔지니어가 되고 싶습니다.</p>
 <p>광주 소음 지도를 만들 때 예측값과 실측값을 비교해 보니 조용한 곳에서 오차가 컸습니다. 네트워크 현장에서도 AI가 짚어 낸 장애 원인이 맞는지 사용자가 겪은 증상과 장비 상태를 살펴 직접 판단하고 싶습니다.</p>
 <p>분석 도구가 바뀌면 어떤 상황에서 결과를 신뢰할 수 있는지도 다시 배워야 합니다. 졸업 후에도 새 도구를 접하면 전에 해결했던 문제에 적용해 결과를 비교해 보고, 사용자의 개인정보를 안전하게 다루는 방법도 함께 익히겠습니다.</p></div>
 <div class="phases"><i id="rail"></i>${join(roadmap,([time,title,...parts])=>`<article class="phase reveal"><span>${time}</span><h3>${title}</h3>${join(parts,phaseBody)}</article>`)}</div>
 </div></section>
 <section id="reflection" class="light block" aria-labelledby="reflectionTitle">
 ${heading('REFLECTION','<h2 id="reflectionTitle">성찰과 계획</h2>')}
 <p class="reflectionIntro reveal">${reflectionIntro}</p>
 <div class="reflections">${join(reflections,([title,...paragraphs])=>`<article>
 <h3 class="reveal">${title}</h3>
 ${join(paragraphs,p=>`<p class="reveal">${p}</p>`)}
 </article>`)}</div>
 </section>
 <section id="credits" class="block" aria-label="AI 활용 내역">${heading('CREDITS','AI 활용 내역')}<div>${aiCopy}</div></section>
 <footer id="end"><canvas id="sky" aria-hidden="true"></canvas>
 <div class="lastLine reveal">${icon('spark','mark')}<h2>꿈을 향해<br>끊임없이 달려갑니다.</h2></div>
 <div class="base"><span>인공지능융합학과　김태현</span><a href="#start" class="scroll">BACK TO TOP<span class="round">${icon('arrow','up')}</span></a></div></footer>`;
$('story').innerHTML=about+journey+work+study+skills+future;


const menuLinks=[['start','처음으로'],['about','자기소개'],['journey','대학생활'],['work','프로젝트'],['study','공부법'],['skills','자기평가'],['future','학습 로드맵'],['reflection','성찰과 계획'],['credits','AI 활용 내역']];
const reader=$('reader'),paper=$('paper');
const menu=`<nav class="directory">${join(menuLinks,([id,name])=>`<a href="#${id}">${name}${icon()}</a>`)}</nav>`;
