import React from 'react';
import Head from 'next/head';
import fs from 'node:fs';
import path from 'node:path';

function inventory() {
 return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'route-data.json'), 'utf8'));
}
export function getStaticPaths() {
 return {paths: Object.keys(inventory()).map(route=>({params:{slug:route.split('/').filter(Boolean)}})),fallback:false};
}
export function getStaticProps({params}) {
 const slug='/'+(params?.slug||[]).join('/');
 const rows=inventory();
 const page=rows[slug]||rows[slug+'/'];
 if(!page)return {notFound:true};
 return {props:{body:page.body}};
}
// Transitional React page shell. Preserve the reviewed Group markup and existing
// browser interactions until the individual components are migrated to JSX.
export default function GroupPage({body}) {
 return <><Head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/></Head><div className="group-react-page" dangerouslySetInnerHTML={{__html:body}}/></>;
}
