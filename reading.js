'use strict';
// v2：本地主题识别 + 牌位 + 正逆位的确定性解读。主题可手动指定，不调用外部接口。
const READING_TOPICS={
 general:{name:'综合指引',object:'当前这件事',check:'记录一项已经完成的动作，而不是只记录心情',groups:{major:'写下一个不能妥协的原则，再删掉一项与它冲突的安排。',Wands:'只保留一个优先目标，给第一步预留二十分钟。',Cups:'用“我现在感到……我需要……”写出一个具体需求。',Swords:'把已知事实、个人猜测和待确认信息分成三列。',Pentacles:'列出可用时间、必要支出与现有支持，先补最缺的一项。'}},
 work:{name:'工作与事业',object:'工作安排与合作',check:'检查任务是否有明确交付物、负责人和截止时间',groups:{major:'写清这次工作选择最重要的条件：成长、收入、边界，按顺序排列。',Wands:'选一项最重要的交付，今天先做一个能给别人看的一版。',Cups:'向协作者确认一次需求，不用“应该懂”代替明确约定。',Swords:'把任务要求、验收标准与未确认事项写成清单，再发给相关人确认。',Pentacles:'核算本周可用工时，给任务排期，超出容量的部分先协商。'}},
 relationship:{name:'感情与关系',object:'这段关系的相处方式',check:'看双方是否有具体回应与兑现，而不只比较表达的强弱',groups:{major:'分别写下你想维持的关系状态与不能接受的边界。',Wands:'提出一次具体的共同安排，时间和做什么都说清楚。',Cups:'选一个平静时段，只讨论一个需求，并请对方说出自己的需要。',Swords:'谈一件实际发生的事，区分对方原话与自己的推测，再确认理解。',Pentacles:'就时间、家务或费用中的一项分工，约定双方各自承担什么。'}},
 study:{name:'学习与成长',object:'学习计划与能力积累',check:'用一次练习的完成度和错题变化检查方法，而不只看学习时长',groups:{major:'确定一个当前阶段的学习目标，暂时不同时追逐所有方向。',Wands:'用二十分钟做一个小练习或作品，把想法转成可检验的输出。',Cups:'记录最让你抗拒的学习环节，并向老师或同伴提出一个具体问题。',Swords:'抽一道代表题，不看答案独立作答，再定位卡住的知识点。',Pentacles:'每天固定一个短练习时段，记录练习内容与一条改进反馈。'}},
 resources:{name:'金钱与资源',object:'预算与资源分配',check:'核对金额、期限和承受上限，不凭牌面决定交易或投入',groups:{major:'写下这次支出的真实用途，区分必要需要与外界比较。',Wands:'把想做的计划列成最低成本试验，先写清总成本和停止条件。',Cups:'检查有没有为了讨好、焦虑或人情而增加的支出。',Swords:'逐项阅读费用、期限与责任条款，不清楚的部分先核实。',Pentacles:'将固定支出、可调整支出与储备分开，先处理已确定的账目。'}},
 self:{name:'日常与自我照顾',object:'生活节奏与精力分配',check:'今晚回看精力是否留有余量，哪件事减少了消耗',groups:{major:'给今天定一个优先需要：休息、独处或陪伴，只围绕它安排一件事。',Wands:'把计划缩成一个小动作，完成后留出休息，不继续加码。',Cups:'说清一项你需要的支持，并拒绝一个目前承担不了的请求。',Swords:'睡前将未完成事项写下来，给每件事安排下次处理时间。',Pentacles:'先安排好一餐、一个休息时段和一处常用空间，少做一件额外任务。'}}
};
function topicKey(question='',chosen='auto'){
 if(chosen!=='auto'&&Object.hasOwn(READING_TOPICS,chosen))return chosen;
 const q=String(question).toLowerCase();
 const rules=[['self',/照顾|休息|疲惫|精力|身心|生活|今天的自己/],['work',/工作|事业|职场|同事|领导|项目|求职|跳槽|创业|升职/],['relationship',/感情|恋爱|伴侣|分手|复合|婚姻|关系|相处|对方/],['study',/学习|考试|课程|考研|论文|技能|成长|学校/],['resources',/钱|金钱|收入|预算|支出|投资|理财|财务|消费|资源/]];
 return rules.find(([,re])=>re.test(q))?.[0]||'general';
}
function readingGroup(card){return card.arcana==='major'?'major':card.suit;}
const POSITION_INTENT={
 '指引':'这张牌给出的重点', '过去':'此前带入当下的经验', '现在':'眼下优先处理的部分',
 '未来可能':'接下来值得留意的变化', '现状':'目前的核心议题', '选择 A':'A 路径的着力点',
 '选择 B':'B 路径的着力点', '阻碍':'让事情卡住的环节', '根源':'需要回看的底层模式',
 '建议':'最适合落实的应对', '可能走向':'后续观察的方向'
};
// 牌位改变阅读功能；阻碍位即使正位，也需读出能力过用或条件缺失。
function positionReading(card,orientation,position,topic='general'){
 const m=meaningFor(card,orientation),t=READING_TOPICS[topic]||READING_TOPICS.general,k=m.keywords;
 let text;
 if(position==='阻碍')text=orientation===1?`阻碍位的重点，是「${k[0]}」如何成为卡点。${m.meaning}检查自己是否用力过头，或一直等这一条件完全满足才肯推进。`:`卡点落在「${k[0]}、${k[1]}」：${m.meaning}先处理这个环节，再增加投入。`;
 else if(position==='根源')text=`根源位要回看的模式是「${k[0]}」。${m.meaning}回想最近一次相似情境：当时采用了什么办法，今天是否仍在重复？`;
 else if(position==='过去')text=`过去位呈现「${k[0]}、${k[1]}」这组经验。${m.meaning}分清其中哪一部分仍影响你对${t.object}的判断，哪一部分已经不必沿用。`;
 else if(position==='未来可能'||position==='可能走向')text=`走向位的观察重点是「${k[0]}」。${m.meaning}下一步就用「${k[1]}」与「${k[2]}」这两个关键词检查进展。`;
 else if(position==='选择 A'||position==='选择 B')text=`${position.replace('选择 ','')} 路径强调「${k[0]}」，同时需要处理「${k[1]}、${k[2]}」。${m.meaning}这条路径的准备动作是：${m.advice}`;
 else if(position==='建议')text=`建议位的核心做法是「${k[0]}」。${m.meaning}落实时先做这一件事：${m.advice}`;
 else text=`围绕${t.object}，这张牌把重点放在「${k[0]}」。${m.meaning}具体从「${k[1]}」和「${k[2]}」这两个方面检查自己的安排。`;
 return {title:POSITION_INTENT[position]||'这个牌位的重点',text,action:m.advice,context:t.groups[readingGroup(card)]};
}
function readingData(spread,selected,question='',chosen='auto'){
 const topic=topicKey(question,chosen),t=READING_TOPICS[topic];
 const cards=selected.map((s,i)=>{const card=TAROT_DECK[s.cardId],m=meaningFor(card,s.orientation),position=SPREADS[spread].positions[i];return{card,m,orientation:s.orientation,position,detail:positionReading(card,s.orientation,position,topic)};});
 const ref=i=>`${cards[i].card.chineseName}（${cards[i].orientation===1?'正位':'逆位'}）`,key=i=>cards[i].m.keywords[0];
 let headline,paragraphs,actionIndex,steps;
 if(spread==='single'){
  headline=`当前先处理「${key(0)}」`;
  paragraphs=[`${ref(0)}把本次${t.name}的重点放在「${cards[0].m.keywords.join('、')}」。${cards[0].m.meaning}与其同时处理所有问题，先把这张牌的建议落实成一个完成得了的动作。`];
  actionIndex=0;steps=[cards[0].m.advice,t.groups[readingGroup(cards[0].card)],t.check+'。'];
 }else if(spread==='three'){
  headline=`先理清「${key(0)}」，现在落到「${key(1)}」`;
  paragraphs=[`过去的${ref(0)}指向「${key(0)}」这条经验：${cards[0].m.meaning}现在的${ref(1)}则把处理重心移到「${key(1)}」：${cards[1].m.meaning}`,
   `两张牌连起来，当前要做的不是重复过去，而是把「${key(0)}」带来的经验转成「${key(1)}」的具体做法。后续${ref(2)}的重点是「${key(2)}」：${cards[2].m.meaning}因此，先执行现在位的建议，再回看走向位，而不把三个阶段混在一起处理。`];
  actionIndex=1;steps=[`现在先做：${cards[1].m.advice}`,`结合${t.name}落实：${t.groups[readingGroup(cards[1].card)]}`,`下次回看「${key(2)}」：${t.check}。`];
 }else if(spread==='choice'){
  headline=`A 看「${key(1)}」，B 看「${key(2)}」`;
  paragraphs=[`共同起点是现状的${ref(0)}：${cards[0].m.meaning}所以比较 A 与 B 时，先明确你想解决的是「${key(0)}」中的哪一个具体问题。`,
   `A 路径的${ref(1)}：${cards[1].m.meaning}B 路径的${ref(2)}：${cards[2].m.meaning}差别不是简单的好坏，而是 A 需要你围绕「${key(1)}」投入，B 需要你回应「${key(2)}」。把两条路径的准备动作、可承担成本与个人底线放在同一张清单里比较。`];
  actionIndex=0;steps=[`先处理共同起点：${cards[0].m.advice}`,`A 的准备动作：${cards[1].m.advice}`,`B 的准备动作：${cards[2].m.advice}`];
 }else{
  headline=`先拆开「${key(1)}」的卡点，再用「${key(3)}」推进`;
  paragraphs=[`现状的${ref(0)}把核心议题放在「${key(0)}」：${cards[0].m.meaning}阻碍的${ref(1)}则要求检查「${key(1)}」。${cards[1].detail.text}`,
   `根源的${ref(2)}要回看的是「${key(2)}」这套模式：${cards[2].m.meaning}建议位的${ref(3)}给出的回应是「${key(3)}」：${cards[3].m.meaning}顺序是先辨认旧模式，再换一种应对，而不是只加大原来的投入。`,
   `可能走向的${ref(4)}聚焦「${key(4)}」：${cards[4].m.meaning}完成建议位的动作后，重点回看「${cards[4].m.keywords[1]}」和「${cards[4].m.keywords[2]}」是否出现在你的体验中。`];
  actionIndex=3;steps=[`先定位卡点：写下与「${key(1)}」最相关的一件具体事情。`,`再执行建议：${cards[3].m.advice}`,`放回${t.name}：${t.groups[readingGroup(cards[3].card)]}`];
 }
 const counts={};cards.forEach(c=>{const g=readingGroup(c.card);counts[g]=(counts[g]||0)+1;});const max=Math.max(...Object.values(counts)),lead=Object.keys(counts).filter(g=>counts[g]===max);
 const names={major:'阶段与价值选择',Wands:'行动与推进',Cups:'情绪与关系',Swords:'事实与表达',Pentacles:'时间与实际资源'};
 const pattern=max>1&&lead.length===1?`${max} 张牌集中在${names[lead[0]]}。本次优先检查：${t.groups[lead[0]]}`:`这组牌需要同时看清不同环节。优先落地${cards[actionIndex].position}位的「${key(actionIndex)}」，其余牌位用来检查执行过程。`;
 return{topic,topicName:t.name,headline,paragraphs,pattern,cards,steps,action:cards[actionIndex].m.advice,check:t.check};
}
function readingHTML(spread,selected,question='',chosen='auto'){
 const r=readingData(spread,selected,question,chosen);
 const comparison=spread==='choice'?`<div class="choice-comparison">${r.cards.slice(1).map((c,i)=>`<section><h3>选择 ${i===0?'A':'B'} · ${esc(c.m.keywords[0])}</h3><p>${esc(c.m.meaning)}</p><p><strong>准备动作</strong>${esc(c.m.advice)}</p><p><strong>落实到${esc(r.topicName)}</strong>${esc(c.detail.context)}</p></section>`).join('')}</div>`:'';
 return `<header class="reading-heading"><span class="reading-seal" aria-hidden="true">✳</span><div><h2>整组牌解读</h2><p>${esc(SPREADS[spread].name)} · ${esc(r.topicName)}</p></div></header><h3 class="reading-headline">${esc(r.headline)}</h3><div class="reading-narrative">${r.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}</div>${comparison}<div class="reading-pattern"><h3>这组牌的重心</h3><p>${esc(r.pattern)}</p></div><div class="reading-plan"><h3>接下来怎么做</h3><ol>${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div><div class="reading-check"><strong>回看标准</strong><p>${esc(r.check)}。</p></div>`;
}
