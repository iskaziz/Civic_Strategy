/** Versioned, constrained animation tuning; never touches simulation time or routing. */
                                                                                                    
export const BASE_ANIMATION_PROFILE                 ={schema:1,blendSeconds:.26,activityWeight:1,footPlant:true};
export const ANIMATION_PROFILE_KEY='civic-ledger:animation-profile-v1';
export function parseAnimationProfile(value        )                 {if(!value||typeof value!=='object')throw Error('Invalid animation profile');const p=value                    ;if(p.schema!==1||!Number.isFinite(p.blendSeconds)||p.blendSeconds<.08||p.blendSeconds>.65||!Number.isFinite(p.activityWeight)||p.activityWeight<.5||p.activityWeight>1.3||typeof p.footPlant!=='boolean')throw Error('Invalid profile values');return {...p}}
export function animationProfile(){try{const raw=localStorage.getItem(ANIMATION_PROFILE_KEY);return raw?parseAnimationProfile(JSON.parse(raw)):BASE_ANIMATION_PROFILE}catch{return BASE_ANIMATION_PROFILE}}
