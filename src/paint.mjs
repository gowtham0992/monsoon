import * as T from 'three'
const common=`
 uniform float time,night,rain,turnover,realm,magic;
 uniform vec3 whale;
 uniform vec4 mothLight;
 uniform vec2 anchor,origin,dir;
 uniform sampler2D horizon,atlas,grove,shops,occ,signs;
 uniform mat4 sunFrame;
 uniform vec2 texel;
 uniform float casting;
 float shade(vec3 p){
   if(casting>.5)return 1.;
   vec3 q=(sunFrame*vec4(p,1.)).xyz*.5+.5;
   float fade=smoothstep(.395,.49,max(abs(q.x-.5),abs(q.y-.5)));
   if(fade>=1.||q.z>1.||q.z<0.)return 1.;
   float visibility=0.;
   for(int i=0;i<7;i++){
    float a=float(i)*2.39996;
    vec2 delta=vec2(cos(a),sin(a))*sqrt(float(i))*.74;
    visibility+=step(q.z-.00059,texture2D(occ,q.xy+delta*texel).r);
   }
   return mix(.61+.39*visibility/7.,1.,fade);
 }
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 vec3 daylight(vec3 c){return c*mix(vec3(1.),vec3(.27,.395,.599),night);}
 float shadow(vec3 p){
  vec2 d=whale.xz-p.xz-vec2(.21,-.8)*(whale.y-p.y);
  return 1.-.44*(1.-smoothstep(.3,1.,length(d/vec2(22.,7.8))));
 }
 vec3 fog(vec3 c,float d){
   return mix(c,mix(vec3(.756,.886,.903),vec3(.105,.207,.34),night),smoothstep(17.,205.,d)*.73);
 }
 vec3 moonDir(){return normalize(vec3(.076,.292,-1.));}
 vec3 vault(vec3 ray){
   float angle=atan(ray.x,-ray.z);
   float u=.5+angle/3.141593;
   u=1.-abs(mod(u,2.)-1.);
   float v=clamp(.082+1.42*asin(clamp(ray.y,-1.,1.)),.001,.999);
   float flow=.0045*sin(ray.x*21.+time*.35)+.004*sin(16.*ray.z-.48*time);
   vec3 c=texture2D(horizon,vec2(clamp(u+flow*v,.003,.997),v)).rgb;
   vec2 w=ray.xz/(max(.1,ray.y)+.1);
   vec2 q=vec2(.5+.44*sin(w.x*1.47+.025*time),.882+.108*sin(2.8*w.y+.13*time));
   c=mix(c,texture2D(horizon,q+flow).rgb,smoothstep(.51,.85,ray.y));
   c=mix(vec3(.77,.89,.90),c,smoothstep(-.04,.115,ray.y));
   float strength=pow(max(dot(ray,normalize(vec3(.52,.24,-1.))),0.),24.);
   c+=vec3(.255,.155,.062)*strength;
   vec2 cell=vec2(angle,ray.y)*257.;
   float star=smoothstep(.995,.999,hash(floor(cell)))*(1.-smoothstep(.08,.38,length(fract(cell)-.5)));
   vec3 sky=mix(c,c*vec3(.139,.26,.434)+vec3(.026,.006,.048)+star*.85,night);
   if(night>.001){
     vec3 dm=ray-moonDir();
     float moon=length(dm);
     float rock=noise(dm.xy*51.)*.37+noise(dm.xy*102.)*.18;
     sky+=night*vec3(.27,.29,.32)*exp(-moon*6.4);
     sky=mix(sky,vec3(1.14,1.027,.818)-rock*vec3(.22,.25,.22),night*(1.-smoothstep(.063,.065,moon)));
   }
   // Thin strata of sea mist separate the farthest three ridges.
   if(ray.y<.26&&ray.y>-.06){
     vec2 p=ray.xz*4.1+vec2(.019,.007)*sin(time*.1);
     float silhouette=.027+noise(p)*.086+noise(p*3.7)*.032+noise(p*16.)*.009;
     float hollow=smoothstep(.12,.69,abs(ray.x+.08));
     float h=silhouette*(.16+.91*hollow);
     float mountain=(1.-smoothstep(h-.002,h,ray.y))*.43;
     sky=mix(sky,daylight(vec3(.43,.582,.71)),mountain);
     h=.015+h*.52*sin(14.*ray.x+1.)+.04*noise(p*6.);
     sky=mix(sky,daylight(vec3(.29,.47,.565)),(1.-smoothstep(h-.0013,h,ray.y))*.37);
     sky=mix(daylight(vec3(.77,.86,.86)),sky,smoothstep(-.035,.068,ray.y));
   }
   return mix(sky,vec3(.38,.51,.59)*(.39+.82*sky.g)*(1.-.61*night),rain*.74);
 }
 vec3 dusk(vec3 v){
   float y=v.y;
   vec3 mist=realm==1.?vec3(.91,.44,.35):realm==2.?vec3(1.,.75,.38):realm==3.?vec3(.78,.34,.53):realm==4.?vec3(.042,.32,.43):vec3(.26,.39,.664);
   vec3 zenith=realm==1.?vec3(.122,.124,.278):realm==2.?vec3(.113,.36,.59):realm==3.?vec3(.107,.061,.241):realm==4.?vec3(.148,.855,.84):vec3(.037,.069,.22);
   vec3 c=mix(mist,zenith,smoothstep(-.08,.56,y));
   vec2 w=v.xz/max(.08,y+.23);
   float cloud=noise(w*2.+time*.023)*.52+noise(w*5.-time*.011)*.31+.17*noise(w*13.);
   if(realm==4.){
     float shafts=noise(vec2(v.x*43.+time*.2,v.z*4.));
     return c*(.73+cloud*.29)+vec3(.39,1.,.88)*shafts*shafts*smoothstep(-.06,.63,y)+.19*pow(max(0.,y),5.);
   }
   c=mix(c,vec3(1.,.796,.61),smoothstep(.52,.81,cloud)*smoothstep(.04,.32,y)*(realm==2.?.8:realm==1.?.36:.11));
   vec3 sun=normalize(vec3(realm==5.?0.:.322,realm==5.?.33:.214,-1.));
   float d=length(v-sun);
   float disk=realm==5.?.173:realm==3.?.125:.098;
   c+=vec3(1.,.7,.31)*exp(-4.7*d)*.44;
   c=mix(c,vec3(1.,.936,.727),1.-smoothstep(disk,disk+.002,d));
   if(realm==5.){
     float eclipse=length(v-sun+vec3(.182*(1.-magic),0.,0.));
     c=mix(c,vec3(.047,.056,.16),1.-smoothstep(.159,.162,eclipse));
     float theta=atan(v.x,v.z);
     float h=y-.35-.135*sin(theta*4.+time*.29)-.054*sin(theta*11.-time*.18);
     float curtains=exp(-abs(h)*6.5)*(.23+.64*noise(vec2(theta*51.,time*.47)));
     c+=mix(vec3(.055,.94,.81),vec3(.471,.27,.85),smoothstep(-.05,.18,h))*curtains*(.6+.8*magic);
   }
   if(realm!=2.){
     vec2 p=vec2(atan(v.x,v.z),asin(v.y))*155.;
     c+=vec3(.95,.97,1.)*smoothstep(.983,1.,hash(floor(p)))*(1.-smoothstep(.036,.21,length(fract(p)-.5)))*smoothstep(.09,.38,y);
   }
   c*=1.-.36*smoothstep(.0,.32,-y);
   return c;
 }
 vec3 air(vec3 ray){
   if(realm>0.)return dusk(ray);
   float k=smoothstep(.31,.69,turnover);
   if(k<=0.)return vault(ray);
   if(k>=1.)return vault(ray*vec3(1.,-1.,1.));
   return mix(vault(ray),vault(ray*vec3(1.,-1.,1.)),k);
 }
`
export function paints(uni){
 const sky=new T.ShaderMaterial({side:T.BackSide,uniforms:uni,depthWrite:false,
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:common+`varying vec3 ray;void main(){gl_FragColor=vec4(air(normalize(ray)),1.);}`})
 const paint=new T.ShaderMaterial({side:T.DoubleSide,uniforms:uni,vertexShader:`
 uniform float time,response,realm,magic;uniform vec2 heart;attribute vec4 ink;
 varying vec4 tint;varying vec3 pos,norm;varying vec2 st;
 void main(){
   tint=ink;st=uv;
   vec4 p=modelMatrix*vec4(position,1.);
   if(ink.w==27.){
     p.z+=uv.x*.28*sin(uv.x*7.-time*5.+position.z);
     p.y+=uv.x*.16*sin(uv.x*4.-time*3.)-.24*uv.x;
   }
   if(ink.w==18.){
     p.x+=.177*sin(time*2.8+p.x*.6+p.z*.3)*uv.y;
   }
   if(ink.w==19.){
     p.y+=.22*sin(position.x+time*1.87)+.12*cos(position.z+time);
   }
   if(ink.w>=50.){
     float m=ink.w-50.,i=floor(m/16.);
     vec2 pivot=vec2(-4.4+i*4.54,2.42+mod(m,16.));
     float a=time*(.51+i*.097);
     vec2 d=position.xy-pivot;
     p.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*d-d;
   }
   if(ink.w==6.){p.x+=.065*sin(time*1.8+p.y*2.+p.z);p.z+=.055*cos(time*1.2+p.x);}
   if(ink.w>=10.&&ink.w<14.){
     float wind=sin(time*1.09+p.z*.55+p.x*.41);
     p.x+=.089*wind*uv.y;p.y+=.041*sin(1.7*time+position.x)*uv.y;
   }
   if(ink.w==45.)p.y+=.027*sin(time*6.7+position.x*16.2+position.z*4.);
   if(ink.w==43.)p.x+=uv.y*.085*sin(2.17*time+p.z*1.043+p.x*.803);
   if((ink.w==44.||ink.w==26.)&&response<6.&&length(p.xz-heart)<11.){
     float pull=sin(response*6.27)*exp(-response*1.01);
     p.z+=pull*(ink.w==44.?.43:.115);
     p.x+=pull*(ink.w==44.?.24:.065);
   }
   if(ink.w==7.){p.x+=sin(time*3.1+position.x*3.+5.*uv.y)*.084*(1.-uv.y);p.z+=.116*sin(time*2.2+p.y*5.)*(1.-uv.y);}
   pos=p.xyz;norm=normalize(mat3(modelMatrix)*normal);
   gl_Position=projectionMatrix*viewMatrix*p;
 }`,fragmentShader:common+`
 varying vec4 tint;varying vec3 pos,norm;varying vec2 st;uniform float reflection,clearance,actorY;
 void main(){
  if(reflection>.5&&pos.y<.045&&turnover<.5)discard;
  // Ease foreground walls out of the line of sight. Cast and mirror passes
  // keep their complete silhouettes, including the roof over the tea room.
  if(casting<.5&&reflection<.5&&clearance>.01){
   vec3 target=vec3(0.,actorY+1.,0.);
   vec3 axis=normalize(cameraPosition-target);
   vec3 v=pos-target;
   float front=dot(v,axis);
   float block=length(v-front*axis);
   if(front>.08&&pos.y>actorY+.02){
     float along=length(cameraPosition-pos);
     float obstruction=1.-smoothstep(.82,1.67,block);
     float nearWall=1.-smoothstep(.61,1.56,along);
     // Use the ground-plane distance for narrow vertical supports so
     // their bases and tops fade with the portion in front of Mio.
     vec2 rail=normalize(cameraPosition.xz);
     float alongRail=dot(v.xz,rail);
     float lateral=length(v.xz-rail*alongRail);
     float upright=(1.-smoothstep(.49,1.22,lateral))*smoothstep(.09,.48,alongRail);
     upright*=1.-smoothstep(1.61,3.85,abs(v.y));
     float cover=max(max(obstruction*smoothstep(.25,.78,front),nearWall),upright)*smoothstep(.08,.68,clearance);
     // Very narrow feathering prevents whole poles switching on in a frame.
     if(cover>.05&&smoothstep(.29,.73,cover)>hash(floor(gl_FragCoord.xy)))discard;
   }
  }
  vec3 n=normalize(norm);int k=int(tint.a+.1);
  vec3 albedo=tint.rgb;
  if(k>0&&k<5){
   vec2 cell=vec2(float((k-1)%2),k<3?1.:0.);
   vec2 uv=st;
   if(k==1)uv=vec2(fract(st.x*2.),st.y);
   vec3 tex=texture2D(atlas,(cell+.006+.988*uv)*.5).rgb;
   albedo*=tex*1.19;
  }
  if(k>=10&&k<14){
    int slot=k-10;
    vec2 cell=vec2(float(slot%2),slot<2?1.:0.);
    vec2 tc=(cell+.014+.972*st)*.5;
    vec3 leaf=texture2D(grove,tc).rgb;
    if(min(min(leaf.r,leaf.g),leaf.b)>.644)discard;
    leaf-=.36*max(0.,min(min(leaf.r,leaf.g),leaf.b)-.41);
    albedo=leaf*vec3(.96,.935,.93);
    n=normalize(vec3(.27,.83,.4));
  }
  if(k>=20&&k<24){
    int slot=k-20;
    vec2 cell=vec2(float(slot%2),slot<2?1.:0.);
    albedo=texture2D(shops,(cell+.008+.984*st)*.5).rgb;
  }
  float key=dot(n,normalize(vec3(.56,.79,-.41)));
  float value=.26*smoothstep(-.38,.01,key)+.27*smoothstep(.12,.36,key)+.16*max(key,0.);
  vec3 c=albedo*(vec3(.49,.595,.68)+value*vec3(1.,.77,.47));
  if(k==6){
    float leaf=noise(st*vec2(26.,17.))+.39*noise(st*9.);
    c*=.79+.24*smoothstep(.49,.72,leaf)+.2*smoothstep(.81,.91,leaf);
    c+=vec3(.104,.078,.021)*max(0.,key);
  }
  float sunAmount=shade(pos+n*.014);
  c*=mix(vec3(.81,.89,1.08),vec3(1.059,.985,.894),sunAmount);
  c=daylight(c*shadow(pos)*sunAmount);
  if(k>=10&&k<14)c=daylight(albedo*(.68+.44*sunAmount)*shadow(pos)*(.82+.23*st.y));
  if(k>=20&&k<24)c=albedo*mix(vec3(.82,.85,.88),vec3(1.25,.93,.72),night+.21);
  if(k==6){
    float moss=noise((pos.xz+origin)*3.7)+.34*noise((pos.zy+origin)*14.);
    c*=vec3(.93,.84,.79)*(.83+.21*moss);
  }
  if(k==7)c*=.86+.2*sin(st.x*15.)+.047*noise(st*80.);
  if(k==9)c=daylight(vec3(.61,.41,.21)*(.7+.4*key)*(.9+.2*sin(st.y*154.)));
  if(k==43)c=daylight(mix(vec3(.19,.256,.12),vec3(.76,.73,.34),st.y)*sunAmount*(.89+.155*sin(pos.z*7.)));
  if(k==26){
    float tarnish=noise(pos.xz*14.+pos.y*6.)+.36*noise(pos.zy*63.);
    float edge=pow(max(0.,dot(reflect(normalize(pos-cameraPosition),n),normalize(vec3(.69,.39,.6)))),14.);
    c=mix(vec3(.19,.305,.261),vec3(.73,.482,.201),smoothstep(.27,.86,tarnish))*(.65+.39*key)+vec3(.82,.61,.32)*edge;
    c+=vec3(.25,.18,.07)*pow(abs(n.x),6.);
    c=daylight(c);
  }
  if(k==28)c=mix(vec3(.15,.17,.19),vec3(1.,.81,.31),smoothstep(.33,.4,st.y)*(1.-smoothstep(.63,.84,st.y)));

  if(k==5){
   float seam=1.-smoothstep(.01,.14,abs(fract(st.y*12.)-.5));
   float rib=sin(st.y*3.14159);
   float bamboo=.5+.5*sin(st.x*125.664);
   c=mix(albedo*.43,vec3(1.,.73,.24),rib*(.53+.36*night+.066*sin(time*2.+pos.z)))+vec3(.122,.025,.013)-seam*.15;
   c*=.843+.12*key+.085*bamboo;
   c+=vec3(.22,.17,.072)*rib*rib;
  }
  if(k>=30&&k<38){
    vec2 tc=vec2((float(k-30)+.01+st.x*.98)*.125,.01+st.y*.98);
    c=texture2D(signs,tc).rgb*(.74+.29*sunAmount);
  }
  if(k==46)c=albedo*(.76+.21*key)+vec3(.18,.08,.06)*(.74+rain*.41+night*.46);
  if(k==47)c=albedo*(.89+.17*key-.12*smoothstep(.96,.999,cos(st.x*11.9)))+night*vec3(.138,.073,.032);
  if(k==48){
    float fibers=noise(st*vec2(108.,62.));
    c=mix(c,albedo*(.86+.34*key),.38+.27*night)*(.91+.17*fibers);
    c+=vec3(.24,.16,.06)*pow(1.-abs(dot(n,normalize(cameraPosition-pos))),3.);
  }
  if(k==49)c=albedo;
  if(mothLight.w>.01){
    vec3 dist=pos-mothLight.xyz;
    c+=vec3(.98,.54,.14)*mothLight.w/(1.+5.*dot(dist,dist));
  }
  if(k==8)c=mix(c,vec3(1.,.71,.29),.19+night*.74)*(.58+.42*st.y);
  float d=length(pos-cameraPosition);
  if(k==17)c=albedo*(.866+.14*key);
  if(k==1)c*=.876+.15*noise(pos.xz*2.);
  c*=.69+.31*smoothstep(-.28,1.1,pos.y);
  c+=vec3(1.,.82,.49)*.091*(1.-night)*pow(max(0.,dot(normalize(pos-cameraPosition),normalize(vec3(.54,.17,-1.)))),8.);
  if(k==27)c=albedo*(.86+.11*sin(st.x*7.+time*5.));
  if(k==14)c=albedo*(1.18+.19*sin(time*2.3+pos.x))+vec3(.185,.056,.019);
  if(k==15)c=albedo*(.8+.18*key)+.16*pow(1.-abs(dot(n,normalize(pos-cameraPosition))),3.);
  if(k==16)c=albedo*(.85+.16*key)+vec3(.1,.87,.8)*magic;
  if(k==18)c=albedo*(.7+.29*key)+vec3(.29,.18,.03)*st.y;
  if(k==19)c=albedo*(.83+.29*key);
  if(realm>0.){
    vec3 mist=realm==1.?vec3(.92,.45,.34):realm==2.?vec3(1.,.79,.47):realm==3.?vec3(.633,.261,.48):realm==4.?vec3(.048,.436,.546):vec3(.23,.4,.64);
    if(realm==4.){
      vec2 w=pos.xz+origin+pos.y*.28;
      float ray=.5+.5*sin(w.x*1.6+sin(w.y+time)*1.5+time*.72);
      float caustic=sin(w.x*3.+w.y*1.72-time)+sin(4.03*w.y+sin(w.x*2.+time)+time*.6);
      c=c*vec3(.71,1.,1.18)+vec3(.09,.33,.27)*(.3*ray+pow(max(0.,1.-abs(caustic)*.88),4.));
    }
    if(realm==2.)c*=vec3(1.11,1.033,.87);
    if(realm==3.)c+=vec3(.138,.038,.107);
    if(realm==5.)c+=vec3(.052,.1,.16);
    float haze=(1.-exp(-max(0.,d-7.)*(realm==4.?.046:.018)));
    c=mix(c,mist,haze*.85);
    if(k==14)c+=.164*albedo*(1.-haze);
    gl_FragColor=vec4(c,1.);return;
  }
  vec3 outColor=fog(c,d);
  if(d>102.){
   vec3 mist=air(normalize(pos-cameraPosition));
   outColor=mix(outColor,mist,smoothstep(95.,212.,d)*.94);
  }
  vec2 location=pos.xz+origin;
  float nearWalk=abs(abs(location.x)-5.14);
  float lightDistance=length(vec2(nearWalk,mod(location.y+21.66-2.36+3.54,7.08)-3.54));
  float lightPool=exp(-lightDistance*1.07)*exp(-abs(pos.y-1.18)*1.65)*(1.-smoothstep(21.,26.,abs(location.y)));
  float roomLight=exp(-.43*length(vec2(abs(location.x)-13.87,location.y+6.6)))*exp(-.39*abs(pos.y-1.89));
  outColor+=vec3(1.,.487,.114)*(.23*roomLight+.54*lightPool*(.32+.68*night));
  if(rain>.001&&length(pos)<90.){
    float shelter=step(9.68,abs(location.x))*step(abs(location.x),17.58)*step(abs(location.y+6.6),4.43);
    float wet=rain*(1.-shelter);
    float shine=pow(max(0.,dot(normalize(cameraPosition-pos),reflect(normalize(vec3(-.41,-.82,.34)),n))),15.);
    outColor*=1.-wet*vec3(.24,.169,.107);
    if(k==2||k==1||k==4)outColor+=wet*(shine*.46+.047*n.y)*vec3(.76,.89,.94);
  }
  gl_FragColor=vec4(outColor,1.);
 }`})
 const sea=new T.ShaderMaterial({side:T.DoubleSide,uniforms:uni,vertexShader:`
 varying vec3 pos;
 void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}
 `,fragmentShader:common+`
 uniform sampler2D mirror;uniform mat4 repro;uniform vec2 strike;uniform float since;uniform vec3 traces[16];uniform float speed,altitude,radius,age;
 varying vec3 pos;
 void main(){
   vec2 p=origin+pos.xz;
   vec3 v=normalize(pos-cameraPosition);
   float d=length(pos-cameraPosition);
   float a=noise(p*vec2(.53,1.52)+time*vec2(.14,.49));
   float b=noise(p*vec2(.85,2.33)-time*vec2(.19,.7));
   float chop=(a-.5)*.51+(b-.5)*.45;
   float ripple=noise(p*vec2(2.8,10.)-vec2(time*.61,time*1.7));
   chop+=(ripple-.5)*.16*(1.-smoothstep(20.,55.,d));
   vec2 diff=pos.xz-strike;diff.y*=.81;
   float travel=length(diff)+.25*chop;
   float wave=smoothstep(0.,.12,since)*(1.-smoothstep(.55,3.9,since));
   float ringEdge=travel-since*4.32;
   float crest=wave*sin(ringEdge*7.9)*exp(-abs(ringEdge)*.72);
   vec3 n=normalize(vec3(.085*(a-.5)+.225*crest*diff.x/(travel+.48),1.,.176*chop+.262*crest*diff.y/(travel+.48)))*(turnover>.5?-1.:1.);
   vec3 ray=reflect(v,n);
   vec4 q=repro*vec4(pos,1.);
   vec2 uv=q.xy/q.w*.5+.5;
   vec3 sky=air(ray);
   vec3 shore=texture2D(mirror,clamp(uv+vec2((a-.5)*.021,chop*.08),.002,.998)).rgb;
   float fresnel=pow(1.-max(0.,dot(-v,n)),2.);
   vec3 sea=mix(vec3(.075,.344,.39),vec3(.185,.644,.612),smoothstep(-.4,.49,chop));
   sea=mix(sea,vec3(.082,.257,.526)+vec3(.36,.71,.74)*smoothstep(.03,.342,chop),smoothstep(.34,.94,turnover));
   vec3 c=mix(daylight(sea),mix(shore,sky,.22),.32+.32*fresnel);
   float glint=pow(max(0.,dot(ray,normalize(vec3(.49,.29,-1.)))),33.);
   c+=vec3(1.,.81,.43)*glint*(.15+smoothstep(.07,.17,chop))*(1.-night);
   vec2 l=vec2(dot(pos.xz,vec2(dir.y,-dir.x)),dot(pos.xz,-dir));
   // The skiff is open above the gunwale. Prevent the water plane and
   // reflected foam showing through its floor when the bow compresses.
   // Move the depth test below the deck for the instant the stern sinks.
   // Keep shading the surface even between the curved hull and the wake.
   gl_FragDepth=gl_FragCoord.z;
   if(since<1.35&&altitude<.16){
     float well=(1.-smoothstep(.51,.79,abs(l.x)))*(1.-smoothstep(1.75,2.18,abs(l.y)));
     float push=well*(1.-smoothstep(.02,.16,altitude))*(1.-smoothstep(.44,1.35,since));
     gl_FragDepth+=push*(1.-gl_FragCoord.z)*.113;
   }
   float wake=abs(abs(l.x)-.61-max(0.,l.y)*.31-chop*.67);
   float foam=(1.-smoothstep(.04,.24+abs(l.y)*.073,wake))*smoothstep(-1.2,.65,l.y)*(1.-smoothstep(1.,9.,l.y))*speed;
   foam+=.48*(1.-smoothstep(.023,.145,abs(length(l*vec2(1.,.416))-.792+chop*.21)));
   foam*=.25+.71*smoothstep(.21,.71,ripple);
   foam*=1.-smoothstep(.1,1.5,altitude);
   if(dot(pos.xz,pos.xz)<240.){
     float froth=0.;
     for(int i=0;i<16;i++){
       vec3 node=traces[i];
       float edge=abs(length(pos.xz-node.xy)-.63-node.z*1.26+chop*.95);
       froth=max(froth,(1.-smoothstep(.03,.36+node.z*.21,edge))*(1.-smoothstep(.23,1.76,node.z)));
     }
     foam=max(foam,.89*froth*(.16+.84*ripple));
   }
   foam+=wave*(1.-smoothstep(.14,.81,abs(ringEdge+.32*chop)))*(.38+ripple);
   foam+=wave*(1.-smoothstep(.13,1.33,abs(ringEdge+1.15)))*(.21+.62*ripple);
   float ring=abs(length(pos.xz-anchor)-radius-age*6.+chop*1.35);
   foam+=(1.-smoothstep(0.,3.2,age))*(1.-smoothstep(.23,1.12,ring))*step(.01,age);
   foam+=smoothstep(.26,.39,chop)*.64;
   c=mix(c,daylight(vec3(.87,1.,.956)),clamp(foam,0.,1.));
   c*=mix(shadow(pos)*mix(.37,1.,shade(pos)),1.,turnover);
   c+=vec3(.96,.85,.56)*smoothstep(.77,.89,ripple)*glint*1.55*(1.-night);
   vec2 moonDelta=ray.xy-moonDir().xy;
   float spill=exp(-abs(moonDelta.x)*22.-abs(moonDelta.y)*4.5);
   c+=night*vec3(.97,.85,.62)*spill*(.19+smoothstep(-.05,.12,chop)*1.19);
   vec2 worldWater=pos.xz+origin;
   float glow=exp(-abs(5.16-abs(worldWater.x))*.82)*exp(-abs(worldWater.y)*.089);
   c+=vec3(.87,.426,.11)*glow*(.24+night)*(.33+.67*ripple);
   c+=vec3(.59,.86,.86)*.34*smoothstep(.34,.43,chop);
   vec3 surface=mix(c,daylight(vec3(.72,.87,.89)),smoothstep(54.,238.,d));
   if(realm>0.){
     vec3 floorTint=realm==1.?vec3(.137,.143,.244):realm==2.?vec3(1.,.766,.422):realm==3.?vec3(.143,.062,.23):realm==4.?vec3(.106,.43,.47):vec3(.093,.166,.32);
     surface=mix(floorTint,shore,.47+.41*fresnel);
     surface+=vec3(.41,.34,.27)*smoothstep(.71,.879,ripple)*(.29+chop);
     if(realm==2.)surface=mix(surface,vec3(1.,.894,.74),smoothstep(.22,.75,a)*.81);
     if(realm==4.)surface=floorTint*(.55+.47*b)+vec3(.02,.167,.129)*pow(1.-abs(.5-ripple),7.);
     surface=mix(surface,dusk(v),smoothstep(27.,100.,d));
     gl_FragColor=vec4(surface,1.);return;
   }
   float vanishing=1.-smoothstep(.024,.202,abs(turnover-.5));
   if(vanishing>0.)surface=mix(surface,air(v),vanishing);
   if(rain>.001){
     surface=mix(surface,vec3(.21,.37,.46),rain*(.37-.18*night));
     if(d<29.){
       vec2 space=mat2(.8,.6,-.6,.8)*p*1.53;
       float ripples=0.;
       for(int layer=0;layer<2;layer++){
         vec2 k=floor(space);
         float cycle=time*(1.16+.43*hash(k))+hash(k+5.)*11.;
         vec2 birth=k+floor(cycle)*vec2(13.,23.);
         vec2 center=.27+.46*vec2(hash(birth),hash(birth+12.));
         float life=fract(cycle);
         float r=length(fract(space)-center);
         float crest=abs(r-life*.286);
         float wave=1.-smoothstep(.004,.034,crest);
         ripples+=wave*pow(1.-life,1.3)*smoothstep(0.,.11,life)*(.32+.68*hash(birth-5.));
         space=mat2(1.29,.58,-.58,1.29)*space+13.84;
       }
       surface+=vec3(.29,.44,.5)*rain*ripples*(1.-smoothstep(5.,29.,d));
     }
   }
   gl_FragColor=vec4(surface,1.);
 }`})
 return {sky,paint,sea}
}
