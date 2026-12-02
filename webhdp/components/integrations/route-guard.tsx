'use client';
import {usePathname} from 'next/navigation';
import {useEffect,useRef} from 'react';
// Campus navigation is normally full-document anchors. If a future Next Link
// changes the pathname, reload to reapply page eligibility and unload vendors.
export function IntegrationRouteGuard(){const pathname=usePathname();const initial=useRef<string|null>(null);useEffect(()=>{if(!pathname)return;if(initial.current!==null&&initial.current!==pathname&&document.getElementById('lexicon-integration-engine')){window.location.reload();return}initial.current=pathname},[pathname]);return null}
