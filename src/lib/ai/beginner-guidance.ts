import type {Catalog} from '../catalog-reader';

/** Keep beginner concerns ahead of broad height/course keyword routes. */
export function beginnerGuidance(question:string,catalog:Catalog):string|null{
 const q=question.toLowerCase();
 // Explicit factual/action requests keep their existing specialized routes.
 if(/\b(altitudes?|how high|jump heights?|height of|sort|rank|book|reserve|photos?|pictures?|videos?|prices?|pricing|costs?)\b/.test(q))return null;
 const aff=/\baff\b|accelerated free\s?fall/.test(q);
 const comparison=/\btandem\b/.test(q)&&aff&&/\b(difference|compare|comparison|versus|vs|or|choose|better)\b/.test(q);
 const concern=/\b(scared|afraid|fear|nervous|anxious|anxiety|worried|terrified)\b/.test(q)&&/\b(heights?|skydiving|skydive|jump|jumping|tandem|freefall)\b/.test(q);
 if(!comparison&&!concern)return null;
 const tandemIds=new Set(catalog.experiences.filter(e=>e.category==='tandem').map(e=>e.id));
 const tandem=catalog.faqs.find(f=>tandemIds.has(f.experienceId)&&f.question==='Is tandem suitable for beginners?');
 const course=catalog.experiences.find(e=>e.category==='course'&&/\baff\b/i.test(e.title));
 const affFact=course&&catalog.faqs.find(f=>f.experienceId===course.id&&f.question==='What is AFF?');
 // Missing source facts fall through to normal grounding/human escalation.
 if(!tandem||comparison&&(!course||!affFact))return null;
 const tandemText=`**Tandem:** ${tandem.answer} [Verified beginner FAQ](${tandem.sourceUrl}).`;
 if(comparison)return `${tandemText}\n\n**AFF:** ${affFact!.answer} The listed ${course!.title} is ${course!.duration??'of unverified duration'}; ${course!.highlights.join('; ')}. [Verified course](${course!.sourceUrl}).\n\nIf you want an instructor-managed introduction, consider tandem. If your goal is to learn through a training course, consider AFF. Which experience are you looking for?`;
 return `It’s understandable to feel nervous about a first jump. You can take your time deciding; you don’t need to commit now.\n\n${tandemText}\n\nAs a next step, tell the instructor what worries you and ask them to explain the experience before you decide. This is general guidance, not a guarantee about how you’ll feel or whether you’re eligible. Would you like to compare beginner options or contact the team?`;
}
