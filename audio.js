// Ce fichier appartient à l'application Kandiskyscore.
// Ce logiciel est sous license GNU.: GPL-3.0-or-later
// Auteur : D.Blanchemain
// ***************************************************** variables globales **************************
// License
// 
// This Architecture section is free software; you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation; either version 3 of the License, or (at your option) any later version.
// 
// This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.
// 
// You should have received a copy of the GNU General Public License along with this program; If not, see http://www.gnu.org/licenses.var contextAudio=new AudioContext();

// audio.js

let sourceStat=0;
let playerStat=0;
let tableSrc=[];
let vueStudio=0;
window.vueStudio3D=0;
var points=0;
var compteur=0;
var tempoFoo=[];
var curTempo=0;
let dureePlayer=0;
let tableListSource=[];
let timer;

const clockWorker = new Worker('./clockWorker.js');
clockWorker.onmessage = () => foo();

document.getElementById("simpleSpeaker").addEventListener('click',readSimpleAudio);
document.getElementById("actualiseObj").addEventListener('click',actualiseObjets);
document.getElementById("inpTempo").addEventListener('input',inpTempo);
document.getElementById("sliderTempo").addEventListener('input',sliderTempo);
document.getElementById("renderPlay").addEventListener('click',player);

let maxDuree=0;
let _playToFin=false;
let _stopAtFinPx=-1;

function readPart(){
	let nbp=0;
	var lsgrp=[];
	for(i=0;i<tableObjet.length;i++){
		if(tableObjet[i].etat==1){
			if (tableObjet[i].file!=="" && tableObjet[i].file!==undefined) {
				if (tableObjet[i].class==1 && tableObjet[i].type<23) {
					lsgrp.push(i);
				}
			}
		}
	}
	
	if(playerStat==0){
		playerStat=1;
		if(_playToFin){
			_stopAtFinPx=parseInt(document.getElementById("barFin").style.left);
			_playToFin=false;
		}else{
			_stopAtFinPx=-1;
		}
		buildPlaylist(lsgrp);
		const _barNow = parseFloat(document.getElementById("barVerticale").style.left) / (18 * zoomScale);
		maxDuree = tableListSource.reduce((m, src) => Math.max(m, src.endAudio), 0);
		// Si la barre est déjà après la fin du score, revenir au début et réinitialiser
		if (_barNow >= maxDuree) {
			document.getElementById("barVerticale").style.left = "0px";
			tableListSource.forEach(src => { src.etat = 0; });
		} else {
			// Pré-marquer les objets dont le déclenchement précède la barre comme terminés
			tableListSource.forEach(src => { if (src.start < _barNow) src.etat = 3; });
		}
		curTempo=0;

		try {
			const filesToPreload = lsgrp.map(id => {
				const obj = tableObjet[id];
				return window.api.joinPath(toAbsPath(paramProjet.audioPath), 'tmp', `${obj.id}-fx.wav`);
			});
			const _barStart = parseFloat(document.getElementById("barVerticale").style.left);
			const _startPlay = () => { clockManager.start(_barStart); foo(); };
			window.api.preloadAudio(filesToPreload)
				.then(_startPlay)
				.catch(e => { console.warn("preloadAudio:", e); _startPlay(); });
		} catch(e) {
			console.warn("preloadAudio init:", e);
			clockManager.start(parseFloat(document.getElementById("barVerticale").style.left));
			foo();
		}
		 

		document.getElementById("play3").firstChild.firstChild.setAttribute('d','M5,40 L5,0 M25,0 L25,40');
		//renderPartAudio(0);
		
	}else{
		document.getElementById("play3").firstChild.firstChild.setAttribute('d','M0,40 0,5 30,20 0,35');
		playerStat=0;
		_stopAtFinPx=-1;
		_playToFin=false;
		clockWorker.postMessage({ type: 'stop' });
		clockManager.stop();
		//multiStop();
		window.api.send("toMain", 'killPlay');
		if(vueStudio==1 ){
			window.api.send("toMain", "endEvtAudio;");
		}
	}
}
function playerDebut(){
	document.getElementById("barVerticale").style.left="0px";
	dheures=0;
	dsecondes=0;
	dminutes=0;
	document.getElementById("compteurH").innerHTML = " 00 : ";
	document.getElementById("compteurM").innerHTML = " 00 : ";
	document.getElementById("compteurS").innerHTML = "00";
	document.getElementById("tempo").value=60;
}
function playerPrec(){
	document.getElementById("barVerticale").style.left=(parseInt(document.getElementById("barDebut").style.left)+35)+"px";
	tmp=(parseInt(document.getElementById("barVerticale").style.left)*(720/12960));
	defTime("barVerticale");
	_playToFin=true;
}
function playerSuiv(){
	document.getElementById("barVerticale").style.left=(parseInt(document.getElementById("barFin").style.left)-4)+"px";
	defTime("barVerticale");
}
function playerEnd(){
var nsgrp=[];
nsgrp=[].concat(tableObjet);
nsgrp=nsgrp.sort((s1, s2) => {
 return s1.posX - s2.posX;
});
document.getElementById("barVerticale").style.left=nsgrp[nsgrp.length-1].posX+"px";
defTime("barVerticale");
}
function foo() {
	var ht;
	var st;
	var mt;

	var nbp2;
	var nbp=-1;
	if(playerStat==1){
    var lleft=clockManager.barLeft();
    document.getElementById("barVerticale").style.left=lleft+"px";
    nbp2=Math.floor(parseInt(document.getElementById("barVerticale").style.left)/1200); 
    /*
    if(points<(18/gtempo)){
    	points+=1.065;
    }else{

    	if(nbp2>nbp){	
			 document.getElementById("work").scrollLeft=nbp2*1200;
			 nbp=nbp2;
		 }
		 */
		 document.getElementById("work").scrollLeft=nbp2*1200;
		
		// Temps réel calculé depuis la position de la barre, en tenant compte du tempo
		var _barLeft = parseFloat(document.getElementById("barVerticale").style.left);
		var _totalSec;
		try { _totalSec = pixelToTime(_barLeft); } catch(e) { _totalSec = _barLeft / (18 * zoomScale); }
		barverticTime = _totalSec;
		dheures   = Math.floor(_totalSec / 3600);
		dminutes  = Math.floor((_totalSec % 3600) / 60);
		dsecondes = _totalSec % 60;
		ht = dheures  < 10 ? "0"+dheures  : ""+dheures;
		mt = dminutes < 10 ? "0"+dminutes : ""+dminutes;
		st = dsecondes < 10 ? "0"+dsecondes.toFixed(2) : dsecondes.toFixed(2);
	 	 document.getElementById("compteurH").innerHTML = ht+" : ";
		 document.getElementById("compteurM").innerHTML = mt+" : ";
		 document.getElementById("compteurS").innerHTML = st;
		 points=0;
		 
		 for(i=0;i<tableListSource.length;i++){
			if(tableListSource[i].etat==0 && tableListSource[i].start<=parseFloat(document.getElementById("barVerticale").style.left)/(18*zoomScale)){
				tableListSource[i].etat=1;
				if(tableListSource[i].triggerAudio !== false){
					try {
						var obj=tableObjet[tableListSource[i].obj];
						var outPath=window.api.joinPath(toAbsPath(paramProjet.audioPath),'tmp',`${obj.id}-fx.wav`);
						const durationAfterSpeed=((obj.duree*obj.fin)-(obj.duree*obj.debut))/obj.transposition;
						const envX0 = (obj.envX && obj.envX[0] !== undefined) ? obj.envX[0] : 0;
						const envX1 = (obj.envX && obj.envX[1] !== undefined) ? obj.envX[1] : 1;
						const fadeIn  = obj.fadeIn  || 'l';
						const fadeOut = obj.fadeOut || fadeIn;
						// le serveur audio découpe avant la vitesse : longueur en secondes du fichier, queue de réverbération comprise
						const lectureSec=obj.duree*(obj.fin-obj.debut)+queueReverb(obj);
						const defFade=fadeIn+" "+(durationAfterSpeed*envX0)+" fade "+fadeOut+" 0 "+lectureSec+" "+durationAfterSpeed*(1-envX1);
						const soxParams="pitch "+obj.detune+" speed "+obj.transposition+" vol "+(obj.gain*soxVolume)+" trim "+(obj.debut*obj.duree)+" "+lectureSec+" fade "+defFade;
						window.api.playDirectFile(1, outPath, soxParams);
					} catch(e) { console.error("playback trigger error",e); }
				}
		 	}
		 }
		 
		 if(vueStudio==1 ){
		 	
		 	for(i=0;i<tableListSource.length;i++){
			 	if(tableListSource[i].etat==1 && tableListSource[i].start<barverticTime){
			 		if(tableListSource[i].end >= barverticTime){
				 		tableListSource[i].etat=2;
				 		cmd="obj"+i+";"+tableListSource[i].x+";"+tableListSource[i].y+";"+tableListSource[i].z+";"+tableListSource[i].w+";"+tableListSource[i].index+";"+tableListSource[i].img;
						window.api.send("toMain", "createEvtAudio;"+cmd);
					} else {
						tableListSource[i].etat=3; // déjà terminé, pas d'icône
					}
			 	}
		 	}
		 	for(i=0;i<tableListSource.length;i++){
			 	if(tableListSource[i].etat==2 && tableListSource[i].end<barverticTime){
			 		tableListSource[i].etat=3;
			 		window.api.send("toMain", "delEvtAudio;obj"+i);
			 	}
		 	}
		 
		 }
	//}
	// console.log('time',document.getElementById("renduWav").currentTime)

	 if (window.vueStudio3D == 1) {
		 for (const objId in tableObjet) {
			 const obj = tableObjet[objId];
			 if (obj.class !== 1 || !obj.file) continue;
			 if (!obj.spX || !obj.spT || obj.spT.length < 1) continue;
			 const startSec = obj.posX / 18;
			 const durSec   = (obj.duree * (obj.fin - obj.debut)) / (obj.transposition || 1);
			 if (barverticTime < startSec || barverticTime > startSec + durSec) continue;
			 const relT  = Math.max(0, Math.min(1, (barverticTime - startSec) / durSec));
			 const spTArr = obj.spT.map(Number);
			 const spXArr = obj.spX.map(Number);
			 const spYArr = obj.spY ? obj.spY.map(Number) : [0];
			 const spZArr = obj.spZ ? obj.spZ.map(Number) : [0];
			 const cx = interpolate(spTArr, spXArr, relT);
			 const cy = interpolate(spTArr, spYArr, relT);
			 const cz = interpolate(spTArr, spZArr, relT);
			 window.api.send("toMain", `traj3dCursor;${objId};${cx.toFixed(3)};${cy.toFixed(3)};${cz.toFixed(3)};${(obj.gain||1).toFixed(3)}`);
		 }
	 }

	 if(curTempo < tempoFoo.length && parseFloat(document.getElementById("barVerticale").style.left)/zoomScale>tempoFoo[curTempo].X){
	 	//document.getElementById("renduWav").playbackRate =tempoFoo[curTempo].Y/60;
	 	document.getElementById("tempo").value=tempoFoo[curTempo].Y.toFixed(2);
	 	 curTempo++;
	 }
	 
		const _barPx=parseFloat(document.getElementById("barVerticale").style.left);
		const _atFin=_stopAtFinPx>=0 && _barPx>=_stopAtFinPx;
		if(!_atFin && _barPx/(18*zoomScale)<maxDuree){
	    	clockWorker.postMessage({ type: 'next', delay: 25 });
	    } else {
	    	// Fin du score ou fin de région début→fin
	    	playerStat=0;
	    	_stopAtFinPx=-1;
	    	clockManager.stop();
	    	window.api.send("toMain", "killPlay");
	    	document.getElementById("play3").firstChild.firstChild.setAttribute('d','M0,40 0,5 30,20 0,35');
	    }
    }
}

function foo2() {	
	var nb=240/(dureePlayer*3000);
	document.getElementById("renderPos").value=parseFloat(document.getElementById("renderPos").value)+nb;
	var delay=81;
	if(document.getElementById("renderPos").value<240){
		timer=setTimeout(foo2, delay);
	}else{
		window.api.send("toMain", 'killPlay');
	}
}
// Durée (secondes du fichier rendu, avant vitesse) de la réverbération qui sonne après la fin de l'objet.
// Seulement si la fin de l'objet n'est pas raccourcie et qu'il n'a pas de fondu de sortie.
// Même règle dans renderGroupWidthSoX (main.js).
function queueReverb(obj) {
	if (!(obj.srcRatio > 0 && obj.srcRatio < 1)) return 0;
	const envX1 = (obj.envX && obj.envX[1] !== undefined) ? parseFloat(obj.envX[1]) : 1;
	if (parseFloat(obj.fin) < 0.995 || envX1 < 0.995) return 0;
	return obj.duree * (1 / obj.srcRatio - 1);
}
// buildPlaylist : UN déclencheur audio par objet — utilisé par readPart()
function buildPlaylist(lsgrp) {
	tableListSource = [];
	for (let i = 0; i < lsgrp.length; i++) {
		const obj  = tableObjet[lsgrp[i]];
		const graph = defTypeDb(obj.rmsdb);
		const durSec = ((obj.duree * obj.fin) - (obj.duree * obj.debut)) / obj.transposition;
		const ntime  = obj.posX / 18;
		const spZ0   = (obj.spZ && obj.spZ[0] !== undefined) ? obj.spZ[0] : 0;
		const npz    = (1.4 - spZ0) / 2;
		tableListSource.push({
			obj:   lsgrp[i],
			start: ntime,
			end:   ntime + durSec,
			endAudio: ntime + durSec + queueReverb(obj) / (obj.transposition || 1),
			etat:  0,
			x: (obj.spX && obj.spX[0]) || 0,
			y: (obj.spY && obj.spY[0]) || 0,
			z: npz,
			w: graph.wd * npz,
			img:   graph.img,
			index: Math.round(npz * 100 + 1)
		});
	}
}

// defStudioSrc : UN déclencheur par keyframe — pour les événements visuels du studio 2D
function defStudioSrc(lsgrp) {
	tableListSource=[];
	for (let i=0;i<lsgrp.length;i++){
		var graph=defTypeDb(tableObjet[lsgrp[i]].rmsdb);
		var obj=tableObjet[lsgrp[i]];
		var startSec=obj.debut*obj.duree;
	   var lengthSec= (obj.duree*obj.fin)-(obj.duree*obj.debut);
	   var numSamples=obj.duree*contextAudio.sampleRate;
	   const startSample = Math.floor(startSec * contextAudio.sampleRate);
      const endSample = Math.min(Math.floor((startSec + lengthSec) * contextAudio.sampleRate), numSamples);
      const trimmedLength = endSample - startSample;
		const renderedLength = Math.floor(trimmedLength /obj.transposition);
		const rduree=renderedLength/contextAudio.sampleRate;
		var ntime=obj.posX/18;
		const spT = (obj.spT && obj.spT.length > 0) ? obj.spT : [0];
		const spX = obj.spX || [0];
		const spY = obj.spY || [0];
		const spZ = obj.spZ || [0];
		for(let j=0;j<spT.length;j++){
			var npoint={};
			var npz=(1.4-(spZ[j]||0))/2;
			npoint.triggerAudio = (j === 0);
			npoint.start=ntime+(spT[j]*rduree);
			npoint.end = spT[j+1] !== undefined
				? ntime+(spT[j+1]*rduree)
				: ntime+(renderedLength/contextAudio.sampleRate);
			npoint.obj=lsgrp[i];
			npoint.x=spX[j]||0;
			npoint.y=spY[j]||0;
			npoint.etat=0;
			npoint.z=npz;
			npoint.w=graph.wd*npz;
			npoint.img=graph.img;
			npoint.index=Math.round((npz*100)+1);
			tableListSource.push(npoint);
		}
	}
	
}
function defTypeDb(objDb) {
	var lscale2=2;	
	if (objDb<-40){
		var ws=30*lscale2;
		var im="./images/png/path4484.png";
	}
	if (objDb>=-39 && objDb<-32){
		var ws=35*lscale2;
		var im="./images/png/path4488.png";
	} 
	if (objDb>=-31 && objDb<-24){
		var ws=40*lscale2;
		var im="./images/png/path4487.png";
	}
	if (objDb>=-23 && objDb<-16){
		var ws=50*lscale2;
		var im="./images/png/path4486.png";
	}
	if (objDb>=-15 && objDb<-8){
		var ws=60*lscale2;
		var im="./images/png/path4489.png";
	}
	if (objDb>=-8 && objDb<-2){
		var ws=70*lscale2;
		var im="./images/png/path4490.png";
	}
	if (objDb>=-2.0){
		var ws=80*lscale2;
		var im="./images/png/path4485.png";
	}
	var rt={
		wd:ws,
		img:im
	};
	return rt;
}

// Convertit une position CSS (px) en temps réel (secondes) en tenant compte du tempoFoo
// tempoFoo est en pixels de partition (non zoomés, comme posX) ; cssPosX est une position à l'écran (zoomée)
function pixelToTime(cssPosX) {
	var x = cssPosX / zoomScale;
	if (tempoFoo.length <= 1) {
		return x / 18;
	}
	var seconds = 0;
	var prevX = 0;
	for (var _i = 0; _i < tempoFoo.length; _i++) {
		var entry = tempoFoo[_i];
		if (entry.X >= x) {
			seconds += (x - prevX) * 60 / (entry.Y * 18);
			return seconds;
		}
		seconds += (entry.X - prevX) * 60 / (entry.Y * 18);
		prevX = entry.X;
	}
	var lastBPM = tempoFoo[tempoFoo.length - 1].Y;
	seconds += (x - prevX) * 60 / (lastBPM * 18);
	return seconds;
}

// Convertit un temps réel (secondes) en position à l'écran (px zoomés) selon tempoFoo
function timeToPixel(seconds) {
	if (tempoFoo.length <= 1) {
		return seconds * 18 * zoomScale;
	}
	var remain = seconds;
	var prevX = 0;
	for (var _i = 0; _i < tempoFoo.length; _i++) {
		var entry = tempoFoo[_i];
		var segDur = (entry.X - prevX) * 60 / (entry.Y * 18);
		if (segDur >= remain) {
			return (prevX + remain * entry.Y * 18 / 60) * zoomScale;
		}
		remain -= segDur;
		prevX = entry.X;
	}
	var lastBPM = tempoFoo[tempoFoo.length - 1].Y;
	return (prevX + remain * lastBPM * 18 / 60) * zoomScale;
}

function defTime(elem) {
	var _posCSS = parseInt(document.getElementById(elem).style.left);
	if(elem=="barDebut"){
		tmp = pixelToTime(_posCSS + 40);
	}else if(elem=="barFin"){
		tmp = pixelToTime(_posCSS);
	}else{
		tmp = Math.max(0, pixelToTime(_posCSS));
	}
	document.getElementById("compteurH").innerHTML = " 00 : ";
	document.getElementById("compteurM").innerHTML = " 00 : ";
	document.getElementById("compteurS").innerHTML = "00";
	dsecondes=Math.round(tmp);

 	var ht=0;
	var mt=Math.floor(tmp/60);
	var st=Math.floor(tmp%60);
	dheures=ht;
	dsecondes=st;
	dminutes=mt;
 	if(ht<10){
 		ht="0"+ht;
 	}
 	if(dminutes<10){
 		mt="0"+mt;
 	}
 	if(dsecondes<10){
 		st="0"+st;
 	}
 	 document.getElementById("compteurH").innerHTML = ht+" : ";
	 document.getElementById("compteurM").innerHTML = mt+" : ";
	 document.getElementById("compteurS").innerHTML = st;
	return tmp;
}

async function readSimpleAudio() {
	if(playerStat==0){
		sourceStat=1;
		if(grpSelect==1){
			playerStat=1;
			readGrpAudio(0);
		}else if(tableObjet[objActif].class==1){
			playerStat=1;
			const obj = tableObjet[objActif];
		    if (!obj || !obj.file) throw new Error("Objet ou fichier introuvable");
		    
		    const filePath = obj.file;
		    const dir = await rdDirName(filePath);
		    let baseName = await rdBaseName(filePath);
		    baseName=baseName.split(".")[0];
		    let outPath ="";
		    outPath=window.api.joinPath(toAbsPath(paramProjet.audioPath),'tmp',`${obj.id}-fx.wav`);
		    const durationAfterSpeed=((obj.duree*obj.fin)-(obj.duree*obj.debut))/obj.transposition;
		    const _fadeIn  = obj.fadeIn  || 'l';
		    const _fadeOut = obj.fadeOut || _fadeIn;
		    const defFade=_fadeIn+" "+(durationAfterSpeed*obj.envX[0])+" fade "+_fadeOut+" 0 "+durationAfterSpeed+" "+durationAfterSpeed*(1-obj.envX[1]);
		    const options = {
			    pitchSemitones: obj.detune,  // équivalent à -500 cents
			    speedFactor: obj.transposition,       // speed 2x
			    gain: obj.gain,
			    startSec: obj.debut*obj.duree,
			    fade:defFade,
			    lengthSec: ((obj.duree*obj.fin)-(obj.duree*obj.debut))/obj.transposition
				 };
				 document.getElementById("barVerticale").style.left=((tableObjet[objActif].posX-4)*zoomScale)+"px";
				 defTime("barVerticale");
				 if(vueStudio==1 ){
					defStudioSrc([objActif]);
				 }
				 lsgrp=[];
				 lsgrp[0]=objActif;
				 defStudioSrc(lsgrp);
				 maxDuree=durationAfterSpeed+queueReverb(obj)/(obj.transposition||1)+(obj.posX/18);
				 clockManager.start(parseFloat(document.getElementById("barVerticale").style.left));
	  			 foo();
			 // La lecture est gérée par foo() via playDirectFile(1, outPath, soxParams)
			}else if(grpSelect==1 ||  tableObjet[objActif].class==4){
				playerStat=1;
				readGrpAudio(0);
			}
	}else{
		sourceStat=0;
		playerStat=0;
		if(tableObjet[objActif].class==1){
			window.api.send("toMain", 'killPlay');
		}else{
			multiStop();
		}
	}
	
}
function lastAudioInGrp(lgrp) {
	var lmax=-1;
	var iref=0;
	var maxDuree=0;
	var lmin=65535;
	var ratioT=(720/12960);
	var lgi=0;
	var maxPos=0;
	for(let i=0;i<lgrp.length;i++){
		var localDuree=tableObjet[lgrp[i]].duree/tableObjet[lgrp[i]].transposition;
		lgi= localDuree/ratioT;
		if(tableObjet[lgrp[i]].posX+lgi>maxPos){
			lmax=tableObjet[lgrp[i]].posX;
			iref=i;
			maxDuree=localDuree;
			maxPos=tableObjet[lgrp[i]].posX+lgi;
		}
	}
	return param = {
			id:iref,
			maxDuree:maxDuree,
			maxPosX:maxPos};
}
function lastAudio() {
	var lmax=-1;
	var iref=0;
	var maxDuree=0;
	var lmin=65535;
	var ratioT=(720/12960);
	var lgi=0;
	var maxPos=0;
	for(let i=0;i<tableObjet.length;i++){
		var localDuree=(tableObjet[i].duree*(1/tableObjet[i].transposition));
		lgi= localDuree/ratioT;
		if(tableObjet[i].posX+lgi>maxPos){
			lmax=tableObjet[i].posX;
			iref=i;
			maxDuree=localDuree;
			maxPos=tableObjet[i].posX+lgi;
		}
	}
	return param = {
			id:iref,
			maxDuree:maxDuree,
			maxPosX:maxPos};
}
function annulAudio(){
	document.getElementById("renderAudio").style.display="none";
}
function player() {
	if (playerStat==0) {
	 playerStat=1;
	
	 const filePath = document.getElementById("rubber").href.substring(6);
	 const startx = dureePlayer*parseFloat(document.getElementById("renderPos").value);
	 const options = {
	 pitchSemitones: 0,  // équivalent à -500 cents
	 speedFactor: 1,       // speed 2x
	 gain: 1,
	 startSec: startx,
	 lengthSec:dureePlayer-startx
	 };
	 document.getElementById("renderPlay").src="./images/png/pauseLect.png";
	 foo2();
	 window.api.playDirectFile(0, filePath, "pitch "+options.pitchSemitones+" speed "+options.speedFactor+" vol "+(options.gain*soxVolume)+" trim "+options.startSec+" "+options.lengthSec);
	 
	 }else{
	 	playerStat=0;
	 	document.getElementById("renderPlay").src="./images/png/lecture.png";
	 	document.getElementById("renderPos").value=0;
	 	if(timer){
			clearTimeout(timer);
		}
	 	window.api.send("toMain", 'killPlay');
	 }
}
function copySliceBuffer(source,len,offset) {
	const buffer1 = source;

	// Créez un AudioBuffer pour la destination (buffer2) avec une longueur plus grande
	var length2= tableBufferIR[tableObjet[objActif].convolver].length;
	const buffer2 = contextAudio.createBuffer(
 	 	buffer1.numberOfChannels, // Nombre de canaux
 	 	length2,                   // Longueur souhaitée pour buffer2 (en échantillons)
 	 	buffer1.sampleRate         // Taux d'échantillonnage
	);

	// Copiez les échantillons de chaque canal de buffer1 vers buffer2
	for (let channel = 0; channel < buffer1.numberOfChannels; channel++) {
	  const sourceChannelData = buffer1.getChannelData(channel);
	  const destinationChannelData = buffer2.getChannelData(channel);
	
	  // Utilisez Float32Array.set pour copier les échantillons, avec ajustement de longueur
	  destinationChannelData.set(sourceChannelData.slice(offset, length2));
	}	
	return buffer2;	
}

// audio.js (Renderer)

// Convertir un ArrayBuffer en AudioBuffer côté Renderer
function arrayBufferToAudioBuffer(audioContext, buf, numChannels, numSamples, sampleRate) {
    const audioBuffer = audioContext.createBuffer(numChannels, numSamples, sampleRate);
    for (let ch = 0; ch < numChannels; ch++) {
        const floatArray = new Float32Array(buf[ch], 0, numSamples);
        audioBuffer.copyToChannel(floatArray, ch, 0);
    }
    return audioBuffer;
}


async function rdDirName(path) {
	const appPaths = await window.api.getPaths();
	let dir="";
	if(appPaths.os=="win32"){
		const ndir=path.split("\\");
		for(i=0;i<ndir.length-1;i++){
			dir=dir+ndir[i]+"\\";
		}
	}else{
		const ndir=path.split("/");
		for(i=0;i<ndir.length-1;i++){
			dir=dir+ndir[i]+"/";
		}
	}
	dir=dir.substring(0, dir.length - 1);
	return dir;
}
async function rdBaseName(path) {
	const appPaths = await window.api.getPaths();
	let baseName="";
	if(appPaths.os=="win32"){
		const ndir=path.split("\\");
		baseName=ndir[ndir.length-1];
	}else{
		const ndir=path.split("/");
		baseName=ndir[ndir.length-1];
	}
	return baseName;
}

function readGrpAudio(){
	var ratioT=(720/12960);
	var posX;
	var bar;
	var startX;
	var curTime = contextAudio.currentTime;
	tableSrc=[];
	var gainNode=[];
	var panner=[];
	var convolver=[];
	var ndeb=[];
	var nfin=[];
	var grp=[];

	if(grpSelect==1){
		var minx=tableObjet[preservSelect[0]].posX;
		for(let i=0;i<preservSelect.length;i++){
			if(tableObjet[preservSelect[i]].posX<minx){
				minx=tableObjet[preservSelect[i]].posX;
			}
		}
		var maxx=tableObjet[preservSelect[preservSelect.length-1]].posX;
		for(let i=0;i<preservSelect.length;i++){
			if(tableObjet[preservSelect[i]].posX>maxx){
				maxx=tableObjet[preservSelect[i]].posX;
			}
		}
		for(let i=0;i<tableObjet.length;i++){
			if(tableObjet[i].posX>=minx && tableObjet[i].posX<=maxx){
				if(tableObjet[i].etat==1 && tableObjet[i].class==1  && tableObjet[i].file && tableObjet[i].mute==0){
					grp.push(i);
				}
			}	
		}
	}else if(tableObjet[objActif].class==4){
		var minx=tableObjet[tableObjet[objActif].liste[0]].posX;
		
		for(let i=0;i<tableObjet[objActif].liste.length;i++){
			if(tableObjet[tableObjet[objActif].liste[i]].posX<minx){
				minx=tableObjet[preservSelect[i]].posX;
			}
		}
		var maxx=tableObjet[tableObjet[objActif].liste[tableObjet[objActif].liste.length-1]].posX;
		for(let i=0;i<tableObjet[objActif].liste.length;i++){
			if(tableObjet[tableObjet[objActif].liste[i]].posX>maxx){
				maxx=tableObjet[preservSelect[i]].posX;
			}
		}
		for(let i=0;i<tableObjet.length;i++){
			if(tableObjet[i].posX>=minx && tableObjet[i].posX<=maxx){
				if(tableObjet[i].etat==1 && tableObjet[i].class==1 && tableObjet[i].file && tableObjet[i].mute==0){
					grp.push(i);
				}
			}
		}
	}
	
	var minpos=tableObjet[grp[0]].posX;
	var idpos=0;
	for(let i=0;i<grp.length;i++){
		if(tableObjet[grp[i]].posX<minpos){
			minpos=tableObjet[grp[i]].posX;
			idpos=i;
		}
	}
	var tablePosX=[];
  	var deflastObj=lastAudioInGrp(grp);
  	
  	var j=0;
	if(grp.length>0){
		document.getElementById("barVerticale").style.left=((tableObjet[grp[idpos]].posX-10)*zoomScale)+"px";
		posX=parseFloat(document.getElementById("barVerticale").style.left)/zoomScale;
		bar=(posX*ratioT);
		for(let i=0;i<grp.length;i++){
			if(tableObjet[grp[i]].posX*zoomScale>posX){
				
				var source2=contextAudio.createBufferSource();
				if(tableObjet[grp[i]].convolver!="" && tableBufferIR[tableObjet[grp[i]].convolver].duration>tableBuffer[tableObjet[grp[i]].bufferId].buffer.duration*tableObjet[grp[i]].fin){					
						source2.buffer=copySliceBuffer(tableBuffer[tableObjet[grp[i]].bufferId].buffer,tableBufferIR[tableObjet[grp[i]].convolver].length,0);
				}else{
						source2.buffer =tableBuffer[tableObjet[grp[i]].bufferId].buffer;
				}
				
				tableSrc[j]=contextAudio.createBufferSource();
				if(tableObjet[grp[i]].reverse==true){
					var buf1= new Float32Array();
					var buf2= new Float32Array();
					buf1=source2.buffer.getChannelData(0);
     				buf2=source2.buffer.getChannelData(1);
     				var myArrayBuffer = contextAudio.createBuffer(2, source2.buffer.duration*contextAudio.sampleRate, contextAudio.sampleRate);
     				myArrayBuffer.copyToChannel(buf1.toReversed(), 0, 0);
     				myArrayBuffer.copyToChannel(buf2.toReversed(), 1, 0);
     				tableSrc[j].buffer=myArrayBuffer;
     			}else{
     				tableSrc[j]=source2;
     			}
     			

				gainNode[j] = contextAudio.createGain();
				panner[j] = contextAudio.createPanner();
				convolver[j] = contextAudio.createConvolver();
				now=curTime+((tableObjet[i].posX*ratioT)-bar);
				var rt=readSourceAudio(contextAudio,tableSrc[j],grp[i],gainNode[j],now,panner[j],convolver[j]);	
				tableSrc[j]=rt.src;
				defPeak(j,rt.src,tableObjet[grp[i]].gain);
				ndeb[j]=rt.ndeb;
				nfin[j]=rt.nfin;
				tablePosX.push(tableObjet[grp[i]].posX);
				j++;
			}
		}		
		tableSrc[deflastObj.id].onended = () => {
			  			sourceStat=0;
			  				clearTimeout(timer);
			  				clockWorker.postMessage({ type: 'stop' });
			  				clockManager.stop();
	  						playerStat=0;

					};
  		playerStat=1;
  		defTime("barVerticale");
  		clockManager.start(parseFloat(document.getElementById("barVerticale").style.left));
  		foo();
		for(let i=0;i<tableSrc.length;i++){
			if(tableSrc[i] && tablePosX[i]>posX){
				startX=(tablePosX[i])*ratioT;
				tableSrc[i].start(contextAudio.currentTime+(startX-bar),ndeb[i],nfin[i]);
				playerStat=1;
			}
		}	
		
	}
}
let peak=[];

function saveRenduAudio(duree,file){
dureePlayer = duree;
playerStat=0;
	var a;
	document.getElementById("renderAudio").style.display="block";
	if(document.getElementById("rubber")){
		a=document.getElementById("rubber");
	}else{
	a = document.createElement('a');
	document.getElementById("renderAudioBlock").appendChild(a);
	a.id="rubber";
	}
  //const fileName = file.split(/[\\/]/).pop(); 
  a.href = file;//URL.createObjectURL(rwav);
  a.download = file;
  a.textContent = 'Sauvegarder le fichier audio';
  a.style.display = 'inline-block';
  a.style.margin = '10px';
  a.style.padding = '2px 12px';
  a.style.background = '#0078d7';
  a.style.color = 'white';
  a.style.borderRadius = '6px';
  a.style.textDecoration = 'none';
}

async function renderObjAudio(){
	if (window.wamSpat?.mode === 'hoa') {
		await renderHoaBinaural([objActif]);
		return;
	}
	var lsgrp=[];
	lsgrp.push(objActif);
	const rt= await window.api.renderGroupWidthSoX(lsgrp,JSON.stringify(tableObjet),tableObjet[objActif].posX);
	saveRenduAudio(rt.duration,rt.output);
}

function renderGrpAudio3(ngrp){
	var tempoMap=[];
	if(ngrp && ngrp.length>0){
		grp=[].concat(ngrp);
	}else{
		if(grpSelect==1){
			grp=[].concat(preservSelect);
			document.getElementById("barVerticale").style.left=document.getElementById("grpSelect").style.left;
		}else if(tableObjet[objActif].class==4 || tableObjet[objActif].class=="groupe"){
			grp=[].concat(tableObjet[objActif].liste);
			document.getElementById("barVerticale").style.left=tableObjet[objActif].posX+"px";
			}
	}
	lsgrp = grp.slice();
	lsgrp.sort(function (a, b) {
  return tableObjet[a].posX - tableObjet[b].posX;
});
	
	var indDebut=tempoFoo.find((element) => element.X>=tableObjet[lsgrp[0]].posX);
	var nfin=tableObjet[lsgrp[lsgrp.length-1]].posX+(tableObjet[lsgrp[lsgrp.length-1]].duree*18);
	var indFin=tempoFoo.find((element) => element.X>=nfin);
	let j=tempoPoints.findIndex((element) => element.X>=indDebut.X);
	var i=0;
	var base=tableObjet[lsgrp[0]].posX;
	document.getElementById("barVerticale").style.left=(tableObjet[lsgrp[0]].posX-8)+"px";
	(async () => {
		if (window.wamSpat?.mode === 'hoa') {
			await renderHoaBinaural(lsgrp);
			return;
		}
		const rt= await window.api.renderGroupWidthSoX(lsgrp,JSON.stringify(tableObjet),base);
		saveRenduAudio(rt.duration,rt.output);
	})();
}
function renderIntervalleAudio(){
	var lsgrp=[];
	var tempoMap=[];
	var deb=(parseFloat(document.getElementById("barDebut").style.left)+36)/zoomScale;
	var fin=parseFloat(document.getElementById("barFin").style.left)/zoomScale;
	for(i=0;i<tableObjet.length;i++){
		if(tableObjet[i].etat==1  && tableObjet[i].type<23 && tableObjet[i].posX>deb && tableObjet[i].posX<fin){
			if (tableObjet[i].file!=="" && tableObjet[i].file!==undefined) {
				lsgrp.push(i);
			}
		}
	}
	lsgrp.sort(function (a, b) {
  		return tableObjet[a].posX - tableObjet[b].posX;
	});
	// window.api.send("toMain", "renderGroupSoX;"+lsgrp+";"+JSON.stringify(tableObjet)+";"+tableObjet[0].posX);
	(async () => {
		if (window.wamSpat?.mode === 'hoa') {
			await renderHoaBinaural(lsgrp);
			return;
		}
		const base = lsgrp.length > 0 ? tableObjet[lsgrp[0]].posX : deb;
		const rt= await window.api.renderGroupWidthSoX(lsgrp,JSON.stringify(tableObjet),base);
		saveRenduAudio(rt.duration,rt.output);
	})();
}
async function renderPartAudio(mode){
	var lsgrp=[];
	var startx=parseFloat(document.getElementById("barVerticale").style.left)/zoomScale;
	for(i=0;i<tableObjet.length;i++){
		if(tableObjet[i].etat==1){
			if (tableObjet[i].file!=="" && tableObjet[i].file!==undefined) {
				if (tableObjet[i].type<23 && tableObjet[i].posX>=startx) {
					lsgrp.push(i);
				}
			}
		}
	}
	if (window.wamSpat?.mode === 'hoa') {
		await renderHoaBinaural(lsgrp);
		return;
	}
	const rt= await window.api.renderGroupWidthSoX(lsgrp,JSON.stringify(tableObjet),startx);
	saveRenduAudio(rt.duration,rt.output);
}

function defSourceEnveloppe(id, nduree, gainNode, dtime) {

    const typevar = tableObjet[id].envType;
    const ngain = tableObjet[id].gain;
    const envX = tableObjet[id].envX;
    const envY = tableObjet[id].envY;

    if (typevar === 3) {
        // ----- CURVE -----
        const waveArray = new Float32Array(7);
        for (let i = 0; i < 7; i++) {
            waveArray[i] = ngain * parseFloat(envY[i]);
        }

        // 3e paramètre = durée, pas endTime !
        gainNode.gain.setValueCurveAtTime(waveArray, dtime, nduree);

    } else {

        // point 0
        gainNode.gain.setValueAtTime(ngain * parseFloat(envY[0]), dtime);

        for (let i = 1; i < 7; i++) {

            const t = nduree * parseFloat(envX[i]);
            let v = ngain * parseFloat(envY[i]);

            switch (typevar) {

                case 1: // ----- LINEAR -----
                    gainNode.gain.linearRampToValueAtTime(v, dtime + t);
                    break;

                case 2: // ----- EXPONENTIAL -----
                    // valeurs > 0 obligatoires
                    v = Math.max(v, 1e-6);
                    gainNode.gain.exponentialRampToValueAtTime(v, dtime + t);
                    break;
            }
        }
    }

    return gainNode;
}


// ======================================================================

function reverseMultiBuffersFloat32(srcBuffers) {
    const out = new Array(srcBuffers.length);

    for (let i = 0; i < srcBuffers.length; i++) {
        const ch = srcBuffers[i];
        const rev = new Float32Array(ch.length);

        // copie inversée
        for (let j = 0, k = ch.length - 1; j < ch.length; j++, k--) {
            rev[j] = ch[k];
        }

        out[i] = rev;
    }
    return out;
}
// Réponse impulsionnelle ramenée à la fréquence du son (exigé par ConvolverNode)
const _irResampled = new WeakMap();   // AudioBuffer -> Map(sampleRate -> AudioBuffer)
async function resampleIR(ir, sampleRate) {
    if (ir.sampleRate === sampleRate) return ir;
    if (!_irResampled.has(ir)) _irResampled.set(ir, new Map());
    const cache = _irResampled.get(ir);
    if (!cache.has(sampleRate)) {
        const ctx = new OfflineAudioContext(ir.numberOfChannels, Math.ceil(ir.duration * sampleRate), sampleRate);
        const src = ctx.createBufferSource();
        src.buffer = ir;
        src.connect(ctx.destination);
        src.start();
        cache.set(sampleRate, await ctx.startRendering());
    }
    return cache.get(sampleRate);
}
async function convolveMultiBuffers(rt, irBuffer) {
    const numChannels = rt.numChannels;
    const numSamples  = rt.numSamples;
    const sampleRate  = rt.sampleRate;


    // Convertir IR en AudioBuffer mono si besoin
    let irAudioBuffer;
    if (irBuffer instanceof AudioBuffer) {
        irAudioBuffer = irBuffer;
    } else if (irBuffer instanceof Float32Array) {
        const tmpCtx = new OfflineAudioContext(1, irBuffer.length, sampleRate);
        irAudioBuffer = tmpCtx.createBuffer(1, irBuffer.length, sampleRate);
        irAudioBuffer.copyToChannel(irBuffer, 0);
    } else {
        throw new Error("IR invalide");
    }
    irAudioBuffer = await resampleIR(irAudioBuffer, sampleRate);

    // === Traitement canal-par-canal SANS MIXAGE ===
    const outputChannels = [];

    for (let ch = 0; ch < numChannels; ch++) {

        // Un OfflineAudioContext *par canal*
        const ctx = new OfflineAudioContext({
            numberOfChannels: 1,
            length: numSamples + irAudioBuffer.length,
            sampleRate
        });

        const source = ctx.createBufferSource();
        const conv   = ctx.createConvolver();

        conv.buffer = irAudioBuffer;

        const buf = ctx.createBuffer(1, numSamples, sampleRate);
        buf.copyToChannel(rt.channels[ch], 0);
        source.buffer = buf;

        source.connect(conv);
        conv.connect(ctx.destination);

        source.start();

        const rendered = await ctx.startRendering();

        outputChannels[ch] = rendered.getChannelData(0).slice();
    }

    return {
        sampleRate,
        buffers: outputChannels
    };
}
async function createTempoMap(id){
	return tempoMapObjet(id);
}
// Carte de tempo d'un objet (y = tempo/60 : 1 = 60 bpm, durée inchangée)
function tempoMapObjet(id){
	var tempoMap=[];
	var base=tableObjet[id].posX;
	var nfin=base+(tableObjet[id].duree*18);
	var indDebut=tempoFoo.find((element) => element.X>=base) || tempoFoo[tempoFoo.length-1];
	var indFin=tempoFoo.find((element) => element.X>=nfin) || tempoFoo[tempoFoo.length-1];
	if(!indDebut || !indFin){
		return [{x:0,y:1},{x:tableObjet[id].duree,y:1}];
	}
	let j=tempoPoints.findIndex((element) => element.X>=indDebut.X);
	if(j<0) j=0;
	var i=0;

	tempoMap[0]={x:0, y:indDebut.Y/60};
	i++;
	while(j<tempoPoints.length && tempoPoints[j].X<indFin.X){
		if(tempoPoints[j].X>indDebut.X){
			tempoMap[i]={
				x:(parseFloat(tempoPoints[j].X)-base)/18,
				y:(240-(parseFloat(tempoPoints[j].Y)/0.4167))/60
			};
			i++;
		}
		j++;
	}
	tempoMap[i]={x:(parseFloat(indFin.X)-base)/18, y:indFin.Y/60};

	return tempoMap;
}
// Vrai si la carte de tempo agit sur l'objet ; une carte à 60 bpm partout ne change rien
// et Rubberband (≈ 2 s pour 30 s de son) est alors évité
function tempoActifPourObjet(id){
	if (tempoPoints.length < 2) return false;
	const m = tempoMapObjet(id);
	// Tolérance 5e-4 (0,03 bpm) : le tempo initial (interface.js : 100 - 0,4167·bpm) relu par
	// tempoFoo (240 - Y/0,4167) donne 60,019 bpm au lieu de 60, soit y ≈ 1,00032
	return m.some(p => !isFinite(p.y) || Math.abs(p.y - 1) > 5e-4);
}
// ======================================================================
async function prepareAudio(id, currentChannels, sampleRate, options) {
    const { pitchSemitones, speedFactor, gain, startSec, lengthSec } = options;

    const numChannels = currentChannels.length;
    const totalLength = Math.max(...currentChannels.map(ch => ch.length));

    // ----- TRIM -----
    const startSample = Math.floor(startSec * sampleRate);
    const endSample = Math.min(Math.floor((startSec + lengthSec) * sampleRate), totalLength);
    const trimmedLength = endSample - startSample;

    // ----- NOUVELLE DURÉE APRÈS SPEED -----
    const renderedLength = Math.floor(trimmedLength / speedFactor);

    // ----- CONTEXTE OFFLINE AVEC LA BONNE DURÉE -----
    const offlineCtx = new OfflineAudioContext(numChannels, renderedLength, sampleRate);

    // ----- AudioBuffer avec la portion originale -----
    const buffer = offlineCtx.createBuffer(numChannels, trimmedLength, sampleRate);
    for (let ch = 0; ch < numChannels; ch++) {
        buffer.copyToChannel(currentChannels[ch].subarray(startSample, endSample), ch);
    }

    // ----- SOURCE -----
    const source = offlineCtx.createBufferSource();
    source.buffer = buffer;

    // Speed (change durée finale)
    source.playbackRate.value = speedFactor;
    
    source.detune.value = pitchSemitones;
    // Gain
    const gainNode = offlineCtx.createGain();
    gainNode.gain.value = gain;

    if (typeof defSourceEnveloppe === "function") {
        defSourceEnveloppe(id, lengthSec, gainNode, 0);
    }

    source.connect(gainNode);
    gainNode.connect(offlineCtx.destination);

    source.start(0);

    // ----- RENDU -----
    const renderedBuffer = await offlineCtx.startRendering();

    // ----- EXTRACTION -----
    const processedChannels = [];
    for (let ch = 0; ch < numChannels; ch++) {
        processedChannels.push(new Float32Array(renderedBuffer.getChannelData(ch)));
    }

    return {
    	newlength:renderedLength,
    	buffers:processedChannels
    };
}
function extractEnvelopeForObject(gainPoints, objStartX, objDurationX) {
	 function lerp(a, b, t) {
        return a + (b - a) * t;
    }
    const objEndX = objStartX + objDurationX;
    let result = [];

    // Parcours des segments successifs
    for (let i = 0; i < gainPoints.length - 1; i++) {

        const p1 = gainPoints[i];
        const p2 = gainPoints[i + 1];

        // Segment hors zone → skip
        if (p2.X < objStartX || p1.X > objEndX) 
            continue;

        // Interpolation du point d'entrée (si le segment croise objStartX)
        if (p1.X <= objStartX && p2.X >= objStartX) {
            let t = (objStartX - p1.X) / (p2.X - p1.X);
            result.push({
                X: objStartX,
                Y: lerp(p1.Y, p2.Y, t)
            });
        }

        // Points internes
        if (p1.X >= objStartX && p1.X <= objEndX) {
            result.push({...p1});
        }
    }

    // Interpolation du point de sortie
    for (let i = 0; i < gainPoints.length - 1; i++) {

        const p1 = gainPoints[i];
        const p2 = gainPoints[i + 1];

        if (p1.X <= objEndX && p2.X >= objEndX) {
            let t = (objEndX - p1.X) / (p2.X - p1.X);

            result.push({
                X: objEndX,
                Y: lerp(p1.Y, p2.Y, t)
            });
            break;
        }
    }

    return result;
}
function convertToLocalEnvelope(extracted, objAudioDurationSec) {

    const startX = extracted[0].X;
    const endX = extracted[extracted.length - 1].X;
    const lenX = endX - startX;

    return extracted.map(p => ({
        t: ((p.X - startX) / lenX) * objAudioDurationSec,
        v: (100 - p.Y) * 0.05
    }));
}
function applyEnvelopeToGainNode(gainNode, localEnv) {

    gainNode.gain.cancelScheduledValues(0);

    // Premier point = valeur instantanée
    gainNode.gain.setValueAtTime(localEnv[0].v, 0);

    // Ramps pour les autres points
    for (let i = 1; i < localEnv.length; i++) {
        gainNode.gain.linearRampToValueAtTime(localEnv[i].v, localEnv[i].t);
    }
}


async function generateFxWavForLoad(id) {
    const obj = tableObjet[id];
    if (!obj || !obj.file) throw new Error("Objet ou fichier introuvable");
    if (tempoActifPourObjet(id)) return readSimpleAudioA(id, 0);   // carte de tempo : rendu complet avec Rubberband

    const filePath = window.api.joinPath(toAbsPath(paramProjet.audioPath), obj.file);
    const dir = await rdDirName(filePath);

    const rt = await window.api.loadBuffers(filePath);
    if (!rt || !Array.isArray(rt.channels) || rt.channels.length === 0)
        throw new Error("loadBuffers: aucun canal renvoyé");

    const numChannels = rt.numChannels;
    let numSamples  = rt.numSamples;
    const sampleRate  = rt.sampleRate;
    tableObjet[id].canaux = numChannels;

    let currentChannels = rt.channels.map(ch => new Float32Array(ch));

    let nbrms = 0;
    for (let i = 0; i < numChannels; i++)
        nbrms += rmsToDb(currentChannels[i], obj.gain);
    tableObjet[id].rmsdb = nbrms / numChannels;

    if (obj.reverse)
        currentChannels = await reverseMultiBuffersFloat32(currentChannels);

    if (obj.convolver && tableBufferIR[obj.convolver]) {
        const convResult = await convolveMultiBuffers({ numChannels, numSamples, sampleRate, channels: currentChannels }, tableBufferIR[obj.convolver]);
        currentChannels = convResult.buffers.map(b => new Float32Array(b));
    }
    // Queue de réverbération conservée ; srcRatio = part du rendu occupée par le son d'origine
    const srcSamples = numSamples;
    numSamples = currentChannels[0].length;
    obj.srcRatio = srcSamples / numSamples;

    currentChannels = await applyFxBuffers(obj, numChannels, currentChannels, numSamples, sampleRate);
    const monoBuffer = await mixToMono(currentChannels);

    // Appliquer l'enveloppe de gain globale (identique à postRubberband mode 0)
    const offlineCtx = new OfflineAudioContext(1, monoBuffer.length, sampleRate);
    const song = offlineCtx.createBufferSource();
    const resultBuffer = offlineCtx.createBuffer(1, monoBuffer.length, sampleRate);
    resultBuffer.copyToChannel(monoBuffer, 0);
    song.buffer = resultBuffer;
    const gainNode = offlineCtx.createGain();
    const extracted = extractEnvelopeForObject(gainPoints, obj.posX, song.buffer.duration * 18);
    dureesRenduX.set(id, song.buffer.duration * 18);
    const localEnv  = convertToLocalEnvelope(extracted, song.buffer.duration);
    applyEnvelopeToGainNode(gainNode, localEnv);
    song.connect(gainNode);
    gainNode.connect(offlineCtx.destination);
    song.start(0);
    const renderedBuffer = await offlineCtx.startRendering();

    const envelopedChannels = [new Float32Array(renderedBuffer.getChannelData(0))];
    const finalSamples = envelopedChannels[0].length;

    const premixPath = window.api.joinPath(dir, "tmp", `${obj.id}-premix.wav`);
    await window.api.saveAudioBuffer({ filePath: premixPath, buffer: { sampleRate, channels: envelopedChannels } });

    const outPath = window.api.joinPath(dir, "tmp", `${obj.id}-fx.wav`);
    await spatialiseBuffer(id, outPath, 1, finalSamples, sampleRate, envelopedChannels, "linear", obj.srcRatio);
    memoriserSignatureRendu(id);

    tableObjet[id].flagRevalider = 0;
    const _el = document.getElementById(obj.id);
    if (_el) _el.style.outline = '';

    return true;
}

async function readSimpleAudioA(id,mode) {
    const obj = tableObjet[id];
    console.time();
    if (!obj || !obj.file) throw new Error("Objet ou fichier introuvable");
	 document.getElementById("loading").style.display="block";
    const filePath =window.api.joinPath(toAbsPath(paramProjet.audioPath),obj.file);
    const dir = await rdDirName(filePath);
    let baseName = await rdBaseName(filePath);
    baseName=baseName.split(".")[0];

    const outPath = window.api.joinPath(toAbsPath(paramProjet.audioPath),"tmp",`${obj.id}-fx.wav`);


    // ----- LOAD BUFFERS (via preload, déjà Float32Array) -----
    const rt = await window.api.loadBuffers(filePath);
    if (!rt || !Array.isArray(rt.channels) || rt.channels.length === 0) {
        throw new Error("loadBuffers: aucun canal renvoyé par preload");
    }
    const numChannels = rt.numChannels;
    let numSamples = rt.numSamples;
    const sampleRate = rt.sampleRate;
    tableObjet[id].canaux = numChannels;   // source de vérité : le fichier audio lui-même
    // Clone des buffers pour traitement
    let currentChannels = rt.channels.map(chAb => new Float32Array(chAb));
    var nbrms=0;
    for(let i=0;i<numChannels;i++){
    	nbrms=nbrms+rmsToDb(currentChannels[i],tableObjet[id].gain);
    }
	 tableObjet[id].rmsdb=nbrms/numChannels;
    // ----- REVERSE -----
    if (obj.reverse) {
        currentChannels = await reverseMultiBuffersFloat32(currentChannels);
    }

    // ----- CONVOLUTION IR -----
    if (obj.convolver && tableBufferIR[obj.convolver]) {
        const convResult = await convolveMultiBuffers({ numChannels, numSamples, sampleRate, channels: currentChannels }, tableBufferIR[obj.convolver]);
        currentChannels = convResult.buffers.map(b => new Float32Array(b));
    }
    // Queue de réverbération conservée ; srcRatio = part du rendu occupée par le son d'origine
    const srcSamples = numSamples;
    numSamples = currentChannels[0].length;
    obj.srcRatio = srcSamples / numSamples;
    
	 currentChannels = await applyFxBuffers(obj,numChannels,currentChannels,numSamples,sampleRate);
	 const monoBuffer = await mixToMono(currentChannels);
	 
	  
	 
	 if(mode !== 5 && tempoActifPourObjet(id)){
	 	 await window.api.saveAudioBuffer({
        filePath: window.api.joinPath(`${baseDatatPath}`,"renduin.wav"),
        buffer: { sampleRate, channels: [monoBuffer] }
   	 });
		 const tempoMap = await createTempoMap(id);
		 const info = {
		 	id:id,
		 	mode:mode,
	      sampleRate:sampleRate,
	      channels: 1,
	      length: numSamples,
	      duration: numSamples/sampleRate,   // secondes
	      tempoMap,
	    };
    await new Promise((resolve, reject) => {
	 	_processAudioResolvers.set(id, { resolve, reject });
	 	window.api.send("toMain", "processAudio;" + JSON.stringify(info));
	 });
	 }else{
	 	// Sans carte de tempo : pas d'aller-retour par renduout.wav, le son reste en mémoire
   	 await postRubberband(id,mode,{ channel: monoBuffer, sampleRate });
	 }
	 if (mode === 0) memoriserSignatureRendu(id);

	tableObjet[id].flagRevalider=0;
	const _elRev=document.getElementById(tableObjet[id].id);
	if(_elRev) _elRev.style.outline='';

    return true;
}
async function endTrim(renderedBuffer, nsecondes) {
    const sampleRate = renderedBuffer.sampleRate;
    const full = renderedBuffer.getChannelData(0);

    // Nombre d'échantillons à retirer
    const removeSamples = Math.floor(nsecondes * sampleRate);

    // Longueur finale minimale = 1 (sinon AudioBuffer plante)
    const finalLength = Math.max(1, full.length - removeSamples);

    // Créer le buffer tronqué
    const trimmed = new Float32Array(finalLength);
    trimmed.set(full.subarray(0, finalLength));

    return trimmed;
}
// Évalue un paramètre d'automation à l'instant t avec interpolation par mode
// Format keyframe : { time, value, mode }  — mode : 0=linéaire 1=step 2=exp 3=ease-in-out
function evalAutoParam(events, t) {
    if (!events.length) return 0;
    if (t <= events[0].time) return events[0].value;
    const last = events[events.length - 1];
    if (t >= last.time) return last.value;
    for (let i = 0; i < events.length - 1; i++) {
        const a = events[i], b = events[i + 1];
        if (t >= a.time && t < b.time) {
            const frac = b.time > a.time ? (t - a.time) / (b.time - a.time) : 0;
            switch (a.mode) {
                case 1: return a.value;                                                         // step
                case 2: { const k = 4; return a.value + (b.value - a.value) * (Math.exp(k * frac) - 1) / (Math.exp(k) - 1); } // exp
                case 3: return a.value + (b.value - a.value) * frac * frac * (3 - 2 * frac);   // ease-in-out
                default: return a.value + frac * (b.value - a.value);                          // linear
            }
        }
    }
    return last.value;
}

// Parse la chaîne d'automation d'un slot : "t?v?mode&t?v?mode/.../..."
// Retourne un tableau de tableaux de keyframes (un par paramètre)
function parseAutoBlocks(fxParamString) {
    return (fxParamString || "").split("/").map(blockStr => {
        if (!blockStr) return [];
        return blockStr.split("&").map(seg => {
            const parts = seg.split("?");
            return {
                time:  parseFloat(parts[0] || 0),
                value: parseFloat(parts[1] || 0),
                mode:  parseInt(parts[2]  || 0)   // 0=lin, 1=step, 2=exp, 3=ease
            };
        }).sort((a, b) => a.time - b.time);
    });
}

// Compilateur Faust partagé et greffons déjà compilés : évite de tout recompiler à chaque validation d'objet
let _fxFaustCtxPromise = null;
const _fxGenerators = new Map();   // source DSP -> FaustMonoDspGenerator
function getFxFaustCtx() {
    if (!_fxFaustCtxPromise) {
        _fxFaustCtxPromise = (async () => {
            const faust = window.api.joinPath(window.api.resources, '@grame', 'faustwasm', 'dist', 'esm', 'index.js');
            const { instantiateFaustModuleFromFile, LibFaust, FaustCompiler, FaustMonoDspGenerator } = await import(`file://${faust}`);
            const faustModule = await instantiateFaustModuleFromFile(
                window.api.joinPath(window.api.resources, '@grame', 'faustwasm', 'libfaust-wasm', 'libfaust-wasm.js')
            );
            return { compiler: new FaustCompiler(new LibFaust(faustModule)), FaustMonoDspGenerator };
        })().catch(e => { _fxFaustCtxPromise = null; throw e; });
    }
    return _fxFaustCtxPromise;
}
async function getFxGenerator(name, source) {
    const key = name + '\n' + source;
    if (_fxGenerators.has(key)) return _fxGenerators.get(key);
    const { compiler, FaustMonoDspGenerator } = await getFxFaustCtx();
    const gen = new FaustMonoDspGenerator();
    const ok = await gen.compile(compiler, name, source, '');
    if (!ok) throw new Error(`compilation Faust impossible : ${name}`);
    if (_fxGenerators.size >= 32) _fxGenerators.delete(_fxGenerators.keys().next().value);
    _fxGenerators.set(key, gen);
    return gen;
}

async function applyFxBuffers(obj, numChannels, currentChannels, numSamples, sampleRate) {

    const fxSlots   = obj.tableFx || [];
    const blockSize  = 1024;

    for (let slotIndex = 0; slotIndex < fxSlots.length; slotIndex++) {
        const fxKey  = fxSlots[slotIndex];
        if (!fxKey || !listeFx || !listeFx[fxKey]) continue;
        const fxDesc = listeFx[fxKey];
        const tableFxParam = obj.tableFxParam || [];
        const paramBlocks  = parseAutoBlocks(tableFxParam[slotIndex]);

        // ══════ LV2 ══════
        if (fxDesc.type === 'lv2') {
            const uri = fxDesc.pluginUri;
            const syms = (fxDesc.paramname || '').split(',').map(s => s.trim()).filter(Boolean);
            const automation = {};
            syms.forEach((sym, pi) => {
                const events = paramBlocks[pi] || [];
                if (events.length) automation[sym] = events.map(kf => [kf.time, kf.value, kf.mode]);
            });
            try {
                const res = await window.api.lv2Process({
                    channels:   currentChannels.map(ch => { const c = new Float32Array(ch.length); c.set(ch); return c.buffer; }),
                    sampleRate, uri, automation, blockSize: 1024
                });
                let outCh = res.channels.map(ab => new Float32Array(ab));
                while (outCh.length < numChannels) outCh.push(new Float32Array(outCh[0]));
                currentChannels = outCh.slice(0, numChannels);
            } catch (err) {
                console.warn(`[pipeline] LV2 ${uri} → passthrough`, err);
            }
            continue;
        }

        // ══════ VST3 (pedalboard) ══════
        if (fxDesc.type === 'vst3') {
            const pluginPath = fxDesc.pluginPath;
            const syms = (fxDesc.paramname || '').split(',').map(s => s.trim()).filter(Boolean);
            const automation = {};
            syms.forEach((sym, pi) => {
                const events = paramBlocks[pi] || [];
                if (events.length) {
                    automation[sym] = events.map(kf => [kf.time, kf.value, kf.mode]);
                }
            });
            try {
                const res = await window.api.vst3Process({
                    channels:   currentChannels.map(ch => { const c = new Float32Array(ch.length); c.set(ch); return c.buffer; }),
                    sampleRate, pluginPath, automation, blockSize: 1024
                });
                let outCh = res.channels.map(ab => new Float32Array(ab));
                while (outCh.length < numChannels) outCh.push(new Float32Array(outCh[0]));
                currentChannels = outCh.slice(0, numChannels);
            } catch (err) {
                console.warn(`[pipeline] VST3 ${pluginPath} → passthrough`, err);
            }
            continue;
        }

        // ══════ Faust code inline ══════
        if (fxDesc.type === 'faust-code') {
            const dspSource = (obj.tableFxCode || [])[slotIndex] || '';
            if (!dspSource.trim()) continue;
            try {
                const gen = await getFxGenerator('userDsp', dspSource);
                const proc = await gen.createOfflineProcessor(sampleRate, blockSize);
                const paths = (proc.getParams() || []).map(p => p.path || p);
                const processed = new Array(numChannels);
                for (let ch = 0; ch < numChannels; ch++) {
                    const inBuf = currentChannels[ch];
                    const outBuf = new Float32Array(numSamples);
                    for (let off = 0; off < numSamples; off += blockSize) {
                        const len = Math.min(blockSize, numSamples - off);
                        const t0  = off / sampleRate;
                        paths.forEach((p, pi) => { const blk = paramBlocks[pi] || []; if (!blk.length) return; try { const v = evalAutoParam(blk, t0); if (isFinite(v)) proc.setParamValue(p, v); } catch (_) {} });
                        try {
                            const tmp = proc.render([inBuf.subarray(off, off + len)], len);
                            const raw = Array.isArray(tmp) ? tmp[0] : tmp;
                            if (raw && raw.length > 0 && raw.length <= outBuf.length - off) outBuf.set(raw, off);
                        } catch (renderErr) { console.warn('[pipeline] faust-code render error → passthrough block', renderErr); }
                    }
                    processed[ch] = outBuf;
                }
                currentChannels = processed.map(c => new Float32Array(c));
            } catch (err) {
                console.warn(`[pipeline] FaustCode → passthrough`, err);
            }
            continue;
        }

        // ══════ Faust/WAM classique ══════
        const dspName = fxDesc.greffon;
        let processor = null, paramsPaths = [];
        try {
            let src = await window.api.readFxFile(`./greffons/${dspName}-wasm/${dspName}.dsp`);
            if (src instanceof Uint8Array || src instanceof ArrayBuffer) src = new TextDecoder().decode(src);
            const gen = await getFxGenerator(dspName, src);
            processor = await gen.createOfflineProcessor(sampleRate, blockSize);
            paramsPaths = (processor.getParams() || []).map(p => p.path || p);
        } catch (err) {
            console.warn(`[pipeline] DSP compile slot ${slotIndex} → passthrough`, err);
        }

        const processed = new Array(numChannels);
        for (let ch = 0; ch < numChannels; ch++) {
            const inBuf = currentChannels[ch];
            const outBuf = new Float32Array(numSamples);
            for (let off = 0; off < numSamples; off += blockSize) {
                const len = Math.min(blockSize, numSamples - off);
                const t0  = off / sampleRate;
                if (processor) {
                    paramsPaths.forEach((p, pi) => { const blk = paramBlocks[pi] || []; if (!blk.length) return; try { const v = evalAutoParam(blk, t0); if (isFinite(v)) processor.setParamValue(p, v); } catch (_) {} });
                }
                const slice = inBuf.subarray(off, off + len);
                let out = slice;
                if (processor) {
                    try {
                        const tmp = processor.render([slice], len);
                        const raw = Array.isArray(tmp) ? tmp[0] : tmp;
                        if (raw && raw.length > 0) out = raw.length === len ? raw : raw.subarray(0, Math.min(raw.length, len));
                    } catch (renderErr) {
                        console.warn('[pipeline] Faust render error → passthrough block', renderErr);
                    }
                }
                if (out.length <= outBuf.length - off) outBuf.set(out, off);
            }
            processed[ch] = outBuf;
        }
        currentChannels = processed.map(c => new Float32Array(c));
    }
    return currentChannels;
}

async function loadLayoutJSON(layoutName) {
  const appPaths = await window.api.getPaths();
		  const buf = await window.api.readFile(window.api.joinPath(window.api.resources, 'Dsp', layoutName + '.json'));
    	  const txt = new TextDecoder("utf-8").decode(buf);
    	  return JSON.parse(txt);  
}
function interpolate(times, values, t, type = "linear") {
    if (!times || !times.length) return values && values[0] || 0;
    if (!values || !values.length) return 0;
    if (t <= times[0]) return values[0];
    if (t >= times[times.length - 1]) return values[values.length - 1];

    // trouve l'intervalle
    let lo = 0, hi = times.length - 1;
    while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (times[m] <= t) lo = m; else hi = m;
    }

    const t0 = times[lo], t1 = times[hi];
    const v0 = values[lo] !== undefined ? values[lo] : values[0];
    const v1 = values[hi] !== undefined ? values[hi] : v0;
    const mu = (t - t0) / (t1 - t0 || 1);

    switch (type.toLowerCase()) {
        case "linear":
            return v0 * (1 - mu) + v1 * mu;

        case "exp":
            // évite zéro ou négatif
            const v0e = v0 <= 0 ? 0.0001 : v0;
            const v1e = v1 <= 0 ? 0.0001 : v1;
            return v0e * Math.pow(v1e / v0e, mu);

        case "spline":
        case "catmull-rom":
            const p0 = lo > 0 ? values[lo - 1] : v0;
            const p1 = v0;
            const p2 = v1;
            const p3 = hi + 1 < values.length ? values[hi + 1] : v1;
            const mu2 = mu * mu, mu3 = mu2 * mu;
            return 0.5 * (
                (2 * p1) +
                (-p0 + p2) * mu +
                (2*p0 - 5*p1 + 4*p2 - p3) * mu2 +
                (-p0 + 3*p1 - 3*p2 + p3) * mu3
            );

        default:
            return v0 * (1 - mu) + v1 * mu;
    }
}
function mixToMono(channels) {
    if (channels.length === 0) return null;

    const length = channels[0].length;
    const out = new Float32Array(length);

    for (let i = 0; i < length; i++) {
        let sum = 0;

        for (let c = 0; c < channels.length; c++) {
            sum += channels[c][i];
        }

        out[i] = sum / channels.length; // moyenne → évite clipping
    }

    return out;
}
async function createLayout(layout, numChannels, mode = "vbap3d", order = 3) {
    // ===== LOAD LAYOUT =====
    const layoutJSON = await loadLayoutJSON(layout, numChannels);
    const NP = layoutJSON.speakers.length;

    // ===== INIT FAUST =====
    const appPaths = await window.api.getPaths();
    const faustIdx = window.api.joinPath(window.api.resources, '@grame', 'faustwasm', 'dist', 'esm', 'index.js');
    const { instantiateFaustModuleFromFile, LibFaust, FaustCompiler, FaustMonoDspGenerator } =
        await import(`file://${faustIdx}`);
    const faustModule = await instantiateFaustModuleFromFile(
        window.api.joinPath(window.api.resources, '@grame', 'faustwasm', 'libfaust-wasm', 'libfaust-wasm.js')
    );
    const libFaust = new LibFaust(faustModule);
    const compiler = new FaustCompiler(libFaust);

    if (mode === "hoa") {
        // === HOA : encodeur + décodeur séparés ===
        const N = parseInt(order) || 3;
        const nHoa = (N + 1) * (N + 1);

        const encGen = new FaustMonoDspGenerator();
        const encSrc = generateHoaEncoderDSP(N);
        await encGen.compile(compiler, "hoaenc", encSrc, "");

        const decGen = new FaustMonoDspGenerator();
        const decSrc = generateHoaDecoderDSP(layoutJSON, N);
        await decGen.compile(compiler, "hoadec", decSrc, "");

        return { mode: "hoa", encGenerator: encGen, decGenerator: decGen, P: NP, nHoa, order: N };
    } else {
        // === VBAP 3D (comportement existant) ===
        const dspSource = generateSpatDSP(layoutJSON, numChannels);
        const generator = new FaustMonoDspGenerator();
        await generator.compile(compiler, "spat", dspSource, "");
        return { mode: "vbap3d", generator, P: NP };
    }
}
async function spatialiseBuffer(id, outPath, numChannels, numSamples, sampleRate, currentChannels, interpType = "linear", srcRatio = 1) {
    if (window.wamSpat && window.wamSpat.mode === "hoa") {
        return spatialiseBufferHoa(id, outPath, numChannels, numSamples, sampleRate, currentChannels, interpType, srcRatio);
    }

    // Si wamSpat absent, attend la compilation initiale (lancée dans importConfigProjet)
    // sans en démarrer une seconde, pour éviter la double compilation qui cause la coupure.
    if (!window.wamSpat) {
        if (window.wamSpatPromise) {
            console.warn("[spatialiseBuffer] wamSpat pas encore prêt, attente...");
            window.wamSpat = await window.wamSpatPromise;
        } else {
            window.wamSpatPromise = createLayout(spat3D, 1, spatMode, hoaOrder)
                .then(r => { window.wamSpat = r; return r; })
                .catch(e => { console.error("createLayout fallback:", e); return null; });
            window.wamSpat = await window.wamSpatPromise;
        }
        if (!window.wamSpat) { console.error("[spatialiseBuffer] wamSpat toujours absent"); return; }
    }

    const obj = tableObjet[id];
    // ===== OFFLINE PROCESSOR =====
    const blockSize = 256;   // paramètres lissés (si.smoo) dans le DSP : 256 suffit et divise le temps par deux
    const processor = await window.wamSpat.generator.createOfflineProcessor(sampleRate, blockSize);
	
    // ===== READ AVAILABLE PARAMS =====
    const faustParams = processor.getParams();
    function findParamFor(prefix) {
        const reIndexed = new RegExp(`^/?${prefix}\\d+`, "i");
        return faustParams.find(p => reIndexed.test(p)) || faustParams.find(p => p.toLowerCase().includes(prefix.toLowerCase())) || null;
    }
    const paramX = findParamFor("X");
    const paramY = findParamFor("Y");
    const paramZ = findParamFor("Z");
    const paramD = faustParams.find(p => /dt|dist|cdistance|distance/i.test(p)) || null;

    // ===== PREPARE AUTOMATION ARRAYS =====
    const spX = Array.isArray(obj.spX) ? obj.spX.slice() : [];
    const spY = Array.isArray(obj.spY) ? obj.spY.slice() : [];
    const spZ = Array.isArray(obj.spZ) ? obj.spZ.slice() : [];
    const spD = Array.isArray(obj.spD) ? obj.spD.slice() : [];
    const spT = Array.isArray(obj.spT) ? obj.spT.slice() : [];

    // fallback timeline si absent
    if (!spT.length) {
        const n = Math.max(spX.length, spY.length, spZ.length, spD.length, 1);
        for (let i = 0; i < n; i++) spT[i] = i / (n - 1 || 1);
        console.warn("[spatialiseObjet] spT absent -> synthetic timeline created", spT);
    }

    // convert spT ratio -> secondes
    const durationSec = srcRatio * numSamples / sampleRate;   // trajectoire calée sur le son, hors queue
    const spTimesSec = spT.map(ratio => ratio * durationSec);
    
    // ===== PROCESS AUDIO =====
    const P = window.wamSpat.P;//layoutJSON.speakers.length; window.wamSpat.generator.P;
    let processedChannels = Array.from({ length: P }, () => new Float32Array(numSamples));

    for (let offset = 0; offset < numSamples; offset += blockSize) {
	    const len = Math.min(blockSize, numSamples - offset);
	
	    // --- INPUT BLOCK ---
	    // Mono = 1 seul canal
	    // Multi = N canaux
	    // Nombre de canaux d'entrée (1 si mono)
		 const C = currentChannels.length;
	    const inputBlock = [];
	    for (let ch = 0; ch < C; ch++) {
	        inputBlock[ch] = currentChannels[ch].subarray(offset, offset + len);
	    }
	
	    // --- PARAMS PAR BLOC ---
	    { // valeur de fin de bloc : render() ne lit les paramètres qu'une fois par bloc
	        const t = (offset + len - 1) / sampleRate;
	
	        if (paramX) processor.setParamValue(paramX, interpolate(spTimesSec, spX, t, interpType));
	        if (paramY) processor.setParamValue(paramY, interpolate(spTimesSec, spY, t, interpType));
	        if (paramZ) processor.setParamValue(paramZ, interpolate(spTimesSec, spZ, t, interpType));
	        if (paramD) processor.setParamValue(paramD, interpolate(spTimesSec, spD, t, interpType));
	    }
	
	    // --- TRAITEMENT DSP ---
	    const outputBlock = processor.render(inputBlock, len);
	
	    // --- COPIE OUTPUT ---
	    for (let ch = 0; ch < P; ch++) {
	        processedChannels[ch].set(outputBlock[ch], offset);
	    }
	}
    // ===== SAVE RESULT =====
     document.getElementById("loading").style.display="none";
    await window.api.saveAudioBuffer({ filePath: outPath, buffer: { sampleRate, channels: processedChannels } });

    return outPath;
}

// ══════════════════════════════════════════════════════════
//  HOA pipeline : encodeur → décodeur → P canaux enceintes
//  (ou encodeur seul si exportAmbiX===true → B-format brut)
// ══════════════════════════════════════════════════════════
async function spatialiseBufferHoa(id, outPath, numChannels, numSamples, sampleRate, currentChannels, interpType = "linear", srcRatio = 1) {
    if (!window.wamSpat && window.wamSpatPromise) {
        window.wamSpat = await window.wamSpatPromise;
    }
    if (!window.wamSpat) { console.error("[spatialiseHOA] wamSpat absent"); return; }
    const obj = tableObjet[id];
    const blockSize = 256;   // idem, X/Y/Z lissés dans l'encodeur
    const { encGenerator, decGenerator, P, nHoa } = window.wamSpat;

    // ===== OFFLINE PROCESSORS =====
    const encProc = await encGenerator.createOfflineProcessor(sampleRate, blockSize);
    const encParams = encProc.getParams();
    const paramX = encParams.find(p => /^\/X$/i.test(p)) || encParams.find(p => /\bX\b/i.test(p));
    const paramY = encParams.find(p => /^\/Y$/i.test(p)) || encParams.find(p => /\bY\b/i.test(p));
    const paramZ = encParams.find(p => /^\/Z$/i.test(p)) || encParams.find(p => /\bZ\b/i.test(p));
    const paramG = encParams.find(p => /gain/i.test(p));

    // ===== AUTOMATION =====
    const spX = Array.isArray(obj.spX) ? obj.spX.slice() : [];
    const spY = Array.isArray(obj.spY) ? obj.spY.slice() : [];
    const spZ = Array.isArray(obj.spZ) ? obj.spZ.slice() : [];
    const spT = Array.isArray(obj.spT) ? obj.spT.slice() : [];
    if (!spT.length) {
        const n = Math.max(spX.length, spY.length, spZ.length, 1);
        for (let i = 0; i < n; i++) spT[i] = i / (n - 1 || 1);
    }
    const durationSec = srcRatio * numSamples / sampleRate;   // trajectoire calée sur le son, hors queue
    const spTimesSec = spT.map(r => r * durationSec);

    // ===== DÉTERMINER SI EXPORT AmbiX (B-format brut) =====
    const isAmbiX = (typeof exportAmbiX !== "undefined") && exportAmbiX;
    const outChannels = isAmbiX ? nHoa : P;

    // Tampons de sortie intermédiaires
    const hoaBuf  = Array.from({ length: nHoa }, () => new Float32Array(numSamples));
    const outBuf  = isAmbiX ? hoaBuf : Array.from({ length: P }, () => new Float32Array(numSamples));

    // ===== PASSE 1 : ENCODAGE =====
    for (let offset = 0; offset < numSamples; offset += blockSize) {
        const len = Math.min(blockSize, numSamples - offset);
        const inputBlock = currentChannels.map(ch => ch.subarray(offset, offset + len));

        { // valeur de fin de bloc : render() ne lit les paramètres qu'une fois par bloc
            const t = (offset + len - 1) / sampleRate;
            if (paramX) encProc.setParamValue(paramX, interpolate(spTimesSec, spX, t, interpType));
            if (paramY) encProc.setParamValue(paramY, interpolate(spTimesSec, spY, t, interpType));
            if (paramZ) encProc.setParamValue(paramZ, interpolate(spTimesSec, spZ, t, interpType));
        }
        const encOut = encProc.render(inputBlock, len);
        for (let ch = 0; ch < nHoa; ch++) hoaBuf[ch].set(encOut[ch], offset);
    }

    // ===== PASSE 2 : DÉCODAGE (si pas export AmbiX) =====
    if (!isAmbiX) {
        const decProc = await decGenerator.createOfflineProcessor(sampleRate, blockSize);
        for (let offset = 0; offset < numSamples; offset += blockSize) {
            const len = Math.min(blockSize, numSamples - offset);
            const decIn = hoaBuf.map(ch => ch.subarray(offset, offset + len));
            const decOut = decProc.render(decIn, len);
            for (let ch = 0; ch < P; ch++) outBuf[ch].set(decOut[ch], offset);
        }
    }

    // ===== SAVE =====
    document.getElementById("loading").style.display = "none";
    // Si AmbiX : modifier le chemin pour indiquer le format
    const finalPath = isAmbiX ? outPath.replace(/\.wav$/i, '_ambiX.wav') : outPath;
    await window.api.saveAudioBuffer({ filePath: finalPath, buffer: { sampleRate, channels: outBuf } });
    return finalPath;
}

async function spatialise(id,filePath,interpType="linear") {
	 const obj = tableObjet[id];
    const baseName = rdBaseName(filePath).split(".")[0];
    const outPath = `${rdDirName(filePath)}/tmp/${obj.id}-fx.wav`;

    // ===== LOAD AUDIO BUFFERS =====
    const rt = await window.api.loadBuffers(filePath);
    const numChannels = rt.numChannels;
    let numSamples = rt.numSamples;
    const sampleRate = rt.sampleRate;
    let currentChannels = rt.channels.map(ch => new Float32Array(ch));

    // ===== LOAD LAYOUT =====
    const layoutJSON = await loadLayoutJSON(spat3D);
    const dspSource = generateSpatDSP(layoutJSON, 6);

    // ===== INIT FAUST & COMPILE DSP =====
    const { instantiateFaustModuleFromFile, LibFaust, FaustCompiler, FaustMonoDspGenerator } =
        await import("./resources/@grame/faustwasm/dist/esm/index.js");

    const faustModule = await instantiateFaustModuleFromFile(
        "./resources/@grame/faustwasm/libfaust-wasm/libfaust-wasm.js"
    );

    const libFaust = new LibFaust(faustModule);
    const compiler = new FaustCompiler(libFaust);
    const generator = new FaustMonoDspGenerator();

    await generator.compile(compiler, "spat", dspSource, "");

    // ===== OFFLINE PROCESSOR =====
    const blockSize = 64; // plus réactif
    const processor = await generator.createOfflineProcessor(sampleRate, blockSize);

    // ===== READ AVAILABLE PARAMS =====
    const faustParams = processor.getParams();
    function findParamFor(prefix) {
        const reIndexed = new RegExp(`^/?${prefix}\\d+`, "i");
        return faustParams.find(p => reIndexed.test(p)) || faustParams.find(p => p.toLowerCase().includes(prefix.toLowerCase())) || null;
    }
    const paramX = findParamFor("X");
    const paramY = findParamFor("Y");
    const paramZ = findParamFor("Z");
    const paramD = faustParams.find(p => /dt|dist|cdistance|distance/i.test(p)) || null;

    // ===== PREPARE AUTOMATION ARRAYS =====
    const spX = Array.isArray(obj.spX) ? obj.spX.slice() : [];
    const spY = Array.isArray(obj.spY) ? obj.spY.slice() : [];
    const spZ = Array.isArray(obj.spZ) ? obj.spZ.slice() : [];
    const spD = Array.isArray(obj.spD) ? obj.spD.slice() : [];
    const spT = Array.isArray(obj.spT) ? obj.spT.slice() : [];

    // fallback timeline si absent
    if (!spT.length) {
        const n = Math.max(spX.length, spY.length, spZ.length, spD.length, 1);
        for (let i = 0; i < n; i++) spT[i] = i / (n - 1 || 1);
        console.warn("[spatialiseObjet] spT absent -> synthetic timeline created", spT);
    }

    // convert spT ratio -> secondes
    const durationSec = numSamples / sampleRate;
    const spTimesSec = spT.map(ratio => ratio * durationSec);
    
    // ===== PROCESS AUDIO =====
    const P = layoutJSON.speakers.length;
    let processedChannels = Array.from({ length: P }, () => new Float32Array(numSamples));

    for (let offset = 0; offset < numSamples; offset += blockSize) {
        const len = Math.min(blockSize, numSamples - offset);
        const inputBlock = currentChannels.map(ch => ch.subarray(offset, offset + len));

        // update params par bloc
        { // valeur de fin de bloc : render() ne lit les paramètres qu'une fois par bloc
            const t = (offset + len - 1) / sampleRate;
            if (paramX) processor.setParamValue(paramX, interpolate(spTimesSec, spX, t, interpType));
            if (paramY) processor.setParamValue(paramY, interpolate(spTimesSec, spY, t, interpType));
            if (paramZ) processor.setParamValue(paramZ, interpolate(spTimesSec, spZ, t, interpType));
            if (paramD) processor.setParamValue(paramD, interpolate(spTimesSec, spD, t, interpType));
        }

        const outputBlock = processor.render(inputBlock, len);

        for (let ch = 0; ch < P; ch++) {
            processedChannels[ch].set(outputBlock[ch], offset);
        }
    }

    // ===== SAVE RESULT =====
    await window.api.saveAudioBuffer({ filePath: outPath, buffer: { sampleRate, channels: processedChannels } });

    return outPath;
}

async function postRubberband(id,mode,file) {
	let buffer;
	if (file && file.channel) {
		// Son déjà en mémoire : même fréquence que le contexte → AudioBuffer direct,
		// sinon décodage d'un WAV float en mémoire (même rééchantillonnage qu'avant, sans disque)
		if (file.sampleRate === contextAudio.sampleRate) {
			const ab = contextAudio.createBuffer(1, file.channel.length, file.sampleRate);
			ab.copyToChannel(file.channel, 0);
			return postRubberbandBuffer(id, mode, ab);
		}
		buffer = encodeWavFloat32Mono(file.channel, file.sampleRate);
	} else {
		buffer = await window.api.readFile(file);
	}
  	let audioBuffer;
  	try { audioBuffer = await contextAudio.decodeAudioData(buffer); }
  	catch(e) { console.warn('postRubberband decodeAudioData:', file, e); return; }
  	return postRubberbandBuffer(id, mode, audioBuffer);
}
// WAV 32 bits float mono en mémoire, pour decodeAudioData
function encodeWavFloat32Mono(samples, sampleRate) {
	const dataBytes = samples.length * 4;
	const ab = new ArrayBuffer(44 + dataBytes);
	const v = new DataView(ab);
	const str = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
	str(0, 'RIFF'); v.setUint32(4, 36 + dataBytes, true); str(8, 'WAVE');
	str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 3, true); v.setUint16(22, 1, true);
	v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 4, true);
	v.setUint16(32, 4, true); v.setUint16(34, 32, true);
	str(36, 'data'); v.setUint32(40, dataBytes, true);
	new Float32Array(ab, 44, samples.length).set(samples);
	return ab;
}

// ── Rendu évité quand seuls des paramètres de lecture ont changé ──────
// Le fichier -fx.wav dépend du son, de l'inversion, de la convolution, des effets,
// de la trajectoire, de la position (enveloppe de gain globale, tempo) et de la spatialisation.
// Gain, transposition, désaccord, début/fin et fondus sont appliqués à la lecture.
const signaturesRendu = new Map();   // id → { sig, gain }
const dureesRenduX = new Map();      // id → durée du dernier rendu, en X de partition
function signatureRendu(id) {
	const o = tableObjet[id];
	// Courbes globales réduites à la partie qui touche l'objet : modifier le tempo ou le gain
	// ailleurs dans la partition ne force plus son rendu
	const durX = dureesRenduX.get(id);
	const gainSig = durX !== undefined
		? extractEnvelopeForObject(gainPoints, o.posX, durX).map(p => [p.x, p.y])
		: gainPoints.map(p => [p.X, p.Y]);
	const tempoSig = tempoActifPourObjet(id) ? tempoMapObjet(id).map(p => [p.x, p.y]) : 0;
	return JSON.stringify([
		o.file, o.reverse, o.convolver, !!(o.convolver && tableBufferIR[o.convolver]), o.tableFx, o.tableFxParam, o.tableFxCode,
		o.spX, o.spY, o.spZ, o.spD, o.spT, o.posX, o.duree,
		gainSig, tempoSig,
		typeof spat3D !== 'undefined' ? spat3D : '', typeof spatMode !== 'undefined' ? spatMode : '',
		typeof hoaOrder !== 'undefined' ? hoaOrder : '', contextAudio.sampleRate
	]);
}
function memoriserSignatureRendu(id) {
	try { signaturesRendu.set(id, { sig: signatureRendu(id), gain: parseFloat(tableObjet[id].gain) || 1 }); }
	catch (e) { signaturesRendu.delete(id); }
}
async function validerObjetAudio(id) {
	id = parseInt(id);
	const obj = tableObjet[id];
	const memo = signaturesRendu.get(id);
	let inchange = false;
	try { inchange = !!(obj && obj.file && memo && memo.sig === signatureRendu(id)); } catch (e) {}
	if (inchange) {
		const fxPath = window.api.joinPath(toAbsPath(paramProjet.audioPath), "tmp", `${obj.id}-fx.wav`);
		try { inchange = !!(await window.api.fileExists(fxPath)); } catch (e) { inchange = false; }
	}
	if (!inchange) return readSimpleAudioA(id, 0);
	// Seul le niveau RMS dépend du gain : 20·log10(rms·g) se décale de 20·log10(g'/g)
	const g = parseFloat(obj.gain) || 1;
	if (g > 0 && memo.gain > 0 && isFinite(obj.rmsdb)) obj.rmsdb += 20 * Math.log10(g / memo.gain);
	memo.gain = g;
	obj.flagRevalider = 0;
	const _el = document.getElementById(obj.id);
	if (_el) _el.style.outline = '';
	console.log('[validerObjetAudio] rendu inchangé, recalcul évité pour', obj.id);
	return true;
}

async function postRubberbandBuffer(id, mode, audioBuffer) {
	const numChannels = audioBuffer.numberOfChannels;
   const numSamples = audioBuffer.length;
   const sampleRate =audioBuffer.sampleRate;
   
   const trimmed= await endTrim(audioBuffer,0);
	const trimmedLength = trimmed.length; 
	const offlineCtx = new OfflineAudioContext(1,trimmedLength,sampleRate );
	const song = offlineCtx.createBufferSource();
	const resultBuffer = offlineCtx.createBuffer(1, trimmedLength, sampleRate);
	resultBuffer.copyToChannel(trimmed, 0);  // copie dans le canal 0
	song.buffer = resultBuffer; 
	const gainNode = offlineCtx.createGain();
	const extracted = extractEnvelopeForObject(
    gainPoints,
    tableObjet[id].posX,        // position de l'objet dans le X global
    song.buffer.duration * 18     // durée en X dans la partition
);
	dureesRenduX.set(parseInt(id), song.buffer.duration * 18);
	const localEnv = convertToLocalEnvelope(
    extracted,
    song.buffer.duration   // durée de l'audio en secondes
);
	applyEnvelopeToGainNode(gainNode, localEnv);
	song.connect(gainNode);
	gainNode.connect(offlineCtx.destination);
	song.start(0);	
	const renderedBuffer = await offlineCtx.startRendering();
	
	const currentChannels = [new Float32Array(renderedBuffer.getChannelData(0))];
	const obj = tableObjet[id];
	const filePath=window.api.joinPath(toAbsPath(paramProjet.audioPath),obj.file);
    const dir = await rdDirName(filePath);
    let baseName = await rdBaseName(filePath);
    baseName = baseName.split(".")[0];
    let outPath = window.api.joinPath(`${dir}`,"tmp",`${obj.id}-fx.wav`);
    if (mode == 0) {
        // ===== MODE LECTURE : spatialisation VBAP ou HOA décodé =====
        const premixPath = window.api.joinPath(`${dir}`,"tmp",`${obj.id}-premix.wav`);
        await window.api.saveAudioBuffer({ filePath: premixPath, buffer: { sampleRate, channels: currentChannels } });
        await spatialiseBuffer(id, outPath, numChannels, trimmedLength, sampleRate, currentChannels, "linear", obj.srcRatio);

    } else if (mode == 2) {
        // ===== MODE HOA AmbiX : encodage HOA -> B-format, 1 fichier par objet =====
        const ambiXPath = window.api.joinPath(`${dir}`,'exports',`${obj.id}.wav`);

        // Appliquer les paramètres de lecture via SoX (idem mode 1)
        const durationAfterSpeed = ((obj.duree * obj.fin) - (obj.duree * obj.debut)) / obj.transposition;
        const envX0 = (obj.envX && obj.envX[0] !== undefined) ? obj.envX[0] : 0;
        const envX1 = (obj.envX && obj.envX[1] !== undefined) ? obj.envX[1] : 1;
        const exportFadeIn  = obj.fadeIn  || 'l';
        const exportFadeOut = obj.fadeOut || exportFadeIn;
        const exportLengthSec = durationAfterSpeed + queueReverb(obj) / obj.transposition;
        const exportFade    = `${exportFadeIn} ${durationAfterSpeed * envX0} fade ${exportFadeOut} 0 ${exportLengthSec} ${durationAfterSpeed * (1 - envX1)}`;
        const exportSoxParams = `pitch ${obj.detune} speed ${obj.transposition} vol ${obj.gain} trim ${obj.debut * obj.duree / obj.transposition} ${exportLengthSec} fade ${exportFade}`;

        const tmpSoxPath = window.api.joinPath(`${dir}`, 'tmp', `${obj.id}-hoa-sox.wav`);
        await window.api.saveAudioBuffer({ filePath: tmpSoxPath, buffer: { sampleRate, channels: currentChannels } });
        await window.api.soxProcessExport(tmpSoxPath, exportSoxParams);
        const soxRt = await window.api.loadBuffers(tmpSoxPath);
        const soxChannels = soxRt.channels.map(ch => new Float32Array(ch));
        const soxSamples  = soxRt.numSamples;

        // spatialiseBufferHoa avec exportAmbiX=true sort le B-format brut
        const prevAmbiX = (typeof exportAmbiX !== "undefined") ? exportAmbiX : false;
        exportAmbiX = true;
        try {
            await spatialiseBufferHoa(id, ambiXPath, soxRt.numChannels, soxSamples, soxRt.sampleRate, soxChannels, "linear", durationAfterSpeed / exportLengthSec);
        } finally {
            exportAmbiX = prevAmbiX;
        }
        exportCompteur++;
        if (exportCompteur < exportTable.length) {
            document.getElementById("sliderLParam").style.width = (Math.floor((exportCompteur / exportTable.length) * 100)) + "%";
            await readSimpleAudioA(exportTable[exportCompteur], 2);
        } else {
            document.getElementById("sliderLParam").style.width = "100%";
            document.getElementById("popupLoader").style.display = "none";
            if (renderBinauralMode) {
                await mixAndBinaural(exportTable);
            } else if (confirm("Export AmbiX terminé.\nGénérer un mix AmbiX final (un seul fichier B-format pour toute la partition) ?")) {
                await mixAmbiXFinal(exportTable);
            }
        }

    } else if (mode === 5) {
        // ===== MODE owExport : objet unique, FX inclus, sans spat, sans chaînage =====
        // Écriture directe dans destDir/Audios/ (le dossier est créé par owExportInterp)
        const obj5 = tableObjet[id];
        if (!owExportDestDir) { console.warn('[mode5] owExportDestDir non défini'); return; }
        outPath = window.api.joinPath(owExportDestDir, 'Audios', obj5.id + '.wav');
        await window.api.saveAudioBuffer({ filePath: outPath, buffer: { sampleRate, channels: currentChannels } });
        const spd5 = (obj5.transposition > 0) ? obj5.transposition : 1;
        const fileDur5 = numSamples / sampleRate;
        const dur5Raw  = ((obj5.duree * obj5.fin) - (obj5.duree * obj5.debut)) / spd5;
        const dur5     = (isFinite(dur5Raw) && dur5Raw > 0) ? dur5Raw : fileDur5 / spd5;
        const ex05 = obj5.envX?.[0] ?? 0;
        const ex15 = obj5.envX?.[1] ?? 1;
        const fi5  = (obj5.fadeIn  && obj5.fadeIn  !== 'undefined') ? obj5.fadeIn  : 'l';
        const fo5  = (obj5.fadeOut && obj5.fadeOut !== 'undefined') ? obj5.fadeOut : fi5;
        const long5 = dur5 + queueReverb(obj5) / spd5;
        const fade5 = `${fi5} ${dur5 * ex05} fade ${fo5} 0 ${long5} ${dur5 * (1 - ex15)}`;
        const debut5 = (obj5.debut > 0 && obj5.duree > 0) ? obj5.debut * obj5.duree / spd5 : 0;   // proportion -> secondes, après vitesse
        const detune5 = isFinite(obj5.detune) ? obj5.detune : 0;
        const gain5   = (isFinite(obj5.gain) && obj5.gain > 0) ? obj5.gain : 1;
        const sox5  = `pitch ${detune5} speed ${spd5} vol ${gain5} trim ${debut5} ${long5} fade ${fade5}`;
        console.log('[owExport mode5]', obj5.id, sox5);
        await window.api.soxProcessExport(outPath, sox5);
        document.getElementById("loading").style.display = "none";

    } else {
        // ===== MODE EXPORT DAW (mode=1) : audio sec + SoX =====
        try {
            outPath = window.api.joinPath(`${dir}`,'exports',`${tableObjet[id].id}.wav`);
            await window.api.saveAudioBuffer({ filePath: outPath, buffer: { sampleRate, channels: currentChannels } });
            const exportObj = tableObjet[id];
            const speedFactor = exportObj.transposition > 0 ? exportObj.transposition : 1;
            const durationAfterSpeed = ((exportObj.duree * exportObj.fin) - (exportObj.duree * exportObj.debut)) / speedFactor;
            const envX0 = (exportObj.envX && exportObj.envX[0] !== undefined) ? exportObj.envX[0] : 0;
            const envX1 = (exportObj.envX && exportObj.envX[1] !== undefined) ? exportObj.envX[1] : 1;
            const exportFadeIn  = (exportObj.fadeIn  && exportObj.fadeIn  !== 'undefined') ? exportObj.fadeIn  : 'l';
            const exportFadeOut = (exportObj.fadeOut && exportObj.fadeOut !== 'undefined') ? exportObj.fadeOut : exportFadeIn;
            const exportLengthSec = durationAfterSpeed + queueReverb(exportObj) / speedFactor;
            const exportFade = `${exportFadeIn} ${durationAfterSpeed * envX0} fade ${exportFadeOut} 0 ${exportLengthSec} ${durationAfterSpeed * (1 - envX1)}`;
            const exportSoxParams = `pitch ${exportObj.detune} speed ${speedFactor} vol ${exportObj.gain} trim ${exportObj.debut * exportObj.duree / speedFactor} ${exportLengthSec} fade ${exportFade}`;
            console.log('[exportPart SoX]', tableObjet[id].id, exportSoxParams);
            await window.api.soxProcessExport(outPath, exportSoxParams);
        } catch(e) {
            console.error('[exportPart] erreur sur', tableObjet[id] && tableObjet[id].id, e.message || e);
        }
        document.getElementById("loading").style.display = "none";
        exportCompteur++;
        if (exportCompteur < exportTable.length) {
            document.getElementById("sliderLParam").style.width = (Math.floor((exportCompteur / exportTable.length) * 100)) + "%";
            await readSimpleAudioA(exportTable[exportCompteur], 1);
        } else {
            document.getElementById("sliderLParam").style.width = "100%";
            document.getElementById("popupLoader").style.display = "none";
        }
    }
}

// ── Rendu HOA binaural (menu Rendu) ──────────────────────────────────
async function renderHoaBinaural(lsgrp) {
    if (!lsgrp || lsgrp.length === 0) return;
    exportTable    = lsgrp.slice();
    exportCompteur = 0;
    renderBinauralMode = true;
    document.getElementById("popupLoader").style.display = "block";
    document.getElementById("sliderLParam").style.width = "0%";
    await readSimpleAudioA(exportTable[0], 2);
}

async function mixAndBinaural(lsgrp) {
    renderBinauralMode = false;
    const audioPath  = toAbsPath(paramProjet.audioPath);
    const exportDir  = window.api.joinPath(audioPath, 'exports');

    // Vérifier que les fichiers AmbiX existent
    const objects = [];
    for (const i of lsgrp) {
        const f = window.api.joinPath(exportDir, `${tableObjet[i].id}_ambiX.wav`);
        if (await window.api.fileExists(f)) {
            objects.push({ file: f, posX: tableObjet[i].posX });
        } else {
            console.warn('[binaural] fichier AmbiX absent:', f);
        }
    }
    if (objects.length === 0) {
        alert("Erreur rendu binaural HOA : aucun fichier AmbiX trouvé dans\n" + exportDir);
        return;
    }

    document.getElementById("popupLoader").style.display = "block";
    try {
        const mixResult = await window.api.renderHoaAmbiXMix(objects, exportDir);
        if (!mixResult || !mixResult.output) throw new Error('Mix AmbiX échoué');

        const binauralPath = window.api.joinPath(exportDir, 'rendu_binaural.wav');
        await window.api.renderBinauralFromAmbiX(mixResult.output, binauralPath);

        const info = await window.api.infoFile(binauralPath);
        const duration = info.nbsamples / info.rate;

        document.getElementById("popupLoader").style.display = "none";
        saveRenduAudio(duration, binauralPath);
    } catch(e) {
        document.getElementById("popupLoader").style.display = "none";
        console.error('[binaural] erreur:', e.message, e);
        alert("Erreur rendu binaural HOA :\n" + e.message);
    }
}

async function exportObjAudio(mode){
	const obj = tableObjet[objActif];
	if (!obj || !obj.file) return;
	var lsgrp=[];
	lsgrp.push(objActif);
	await readSimpleAudioA(objActif,1);
	if(mode==0){
		exportToSeq(lsgrp);
	}
}

let exportTable=[];
let exportCompteur=0;
let renderBinauralMode = false;

// Assigne tableObjet[idx].piste pour chaque objet de lsgrp (indices triés par posX)
// de façon à éviter tout chevauchement temporel.
// Durée réelle = duree * (fin - debut) / transposition (durée relative).
function assignPistesExport(lsgrp) {
	var ratioT = 720 / 12960; // secondes par pixel
	var pisteFin = []; // pisteFin[j] = posX de fin du dernier objet sur la piste j

	for (var i = 0; i < lsgrp.length; i++) {
		var obj = tableObjet[lsgrp[i]];
		if (!obj) continue;
		var transpo  = obj.transposition || 1;
		var rw       = (obj.fin !== undefined ? obj.fin : 1) - (obj.debut || 0);
		var duree    = obj.duree * rw / transpo; // durée réelle jouée en secondes
		var dureePixels = duree / ratioT;

		var piste = -1;
		for (var j = 0; j < pisteFin.length; j++) {
			if (obj.posX >= pisteFin[j]) { piste = j; break; }
		}
		if (piste === -1) {
			piste = pisteFin.length;
			pisteFin.push(0);
		}
		pisteFin[piste] = obj.posX + dureePixels;
		obj.piste = piste;
	}
	return pisteFin.length;
}

async function exportIntv(){
	var lsgrp=[];
	var tempoMap=[];
	var deb=parseFloat(document.getElementById("barDebut").style.left)+36;
	var fin=parseFloat(document.getElementById("barFin").style.left);
	for(i=0;i<tableObjet.length;i++){
		if(tableObjet[i].etat==1 && tableObjet[i].posX>deb && tableObjet[i].posX<fin){
			if (tableObjet[i].file!=="" && tableObjet[i].file!==undefined) {
				if( tableObjet[i].type<23 ){
					lsgrp.push(i);
				}
			}
		}
	}
	lsgrp.sort(function (a, b) {
  		return tableObjet[a].posX - tableObjet[b].posX;
	});
	if(lsgrp.length===0) return;
	exportTable=lsgrp;
	exportCompteur=0;
	await readSimpleAudioA(lsgrp[0],1);
	assignPistesExport(lsgrp);
	exportToSeq(lsgrp);
}
async function exportGrp(){
	var tempoMap=[];
	if(grpSelect==1){
		grp=[].concat(preservSelect);
		document.getElementById("barVerticale").style.left=document.getElementById("grpSelect").style.left;
	}else if(tableObjet[objActif].class==4 || tableObjet[objActif].class=="groupe"){
		grp=[].concat(tableObjet[objActif].liste);
		document.getElementById("barVerticale").style.left=tableObjet[objActif].posX+"px";
	}
	var lsgrp=grp.filter(i => tableObjet[i] && tableObjet[i].file!=="" && tableObjet[i].file!==undefined && tableObjet[i].type<23);
	lsgrp.sort(function (a, b) {
   return tableObjet[a].posX - tableObjet[b].posX;
   });
	if(lsgrp.length===0) return;
	exportTable=lsgrp;
	exportCompteur=0;
	await readSimpleAudioA(lsgrp[0],1);
	assignPistesExport(lsgrp);
	exportToSeq(lsgrp);
}
async function exportPart(){
	var tempoMap=[];
	var lsgrp=[];
	for(i=0;i<tableObjet.length;i++){
		if(tableObjet[i].etat==1 && tableObjet[i].mute==0){
			if (tableObjet[i].file!=="" && tableObjet[i].file!==undefined) {
				if( tableObjet[i].type<23 ){
					lsgrp.push(i);
				}
			}
		}
	}
	lsgrp.sort(function (a, b) {
   return tableObjet[a].posX - tableObjet[b].posX;
   });
	if(lsgrp.length===0) return;
	exportTable=lsgrp;
	exportCompteur=0;
	document.getElementById("sliderLParam").style.width="0%";
	document.getElementById("popupLoader").style.display="block";
	try {
		await readSimpleAudioA(lsgrp[0],1);
	} catch(e) {
		console.error('[exportPart] erreur chaîne:', e.message || e);
		document.getElementById("popupLoader").style.display="none";
		return;
	}
	assignPistesExport(lsgrp);
	exportToSeq(lsgrp);
}
async function exportPartSpat() {
	var lsgrp = [];
	for (var i = 0; i < tableObjet.length; i++) {
		if (tableObjet[i].etat == 1 && tableObjet[i].mute == 0) {
			if (tableObjet[i].file !== "" && tableObjet[i].file !== undefined) {
				if (tableObjet[i].type < 23) {
					lsgrp.push(i);
				}
			}
		}
	}
	lsgrp.sort((a, b) => tableObjet[a].posX - tableObjet[b].posX);
	if (lsgrp.length === 0) return;

	document.getElementById("sliderLParam").style.width = "0%";
	document.getElementById("popupLoader").style.display = "block";

	try {
		// Mode HOA : déléguer au pipeline existant
		if (window.wamSpat?.mode === 'hoa') {
			await renderHoaBinaural(lsgrp);
			return;
		}

		// Spatialiser chaque objet → génère les -fx.wav
		for (var k = 0; k < lsgrp.length; k++) {
			document.getElementById("sliderLParam").style.width =
				(Math.floor((k / lsgrp.length) * 80)) + "%";
			await readSimpleAudioA(lsgrp[k], 0);
		}

		document.getElementById("sliderLParam").style.width = "90%";

		// Mix final via SoX — preferFx=true (VBAP multicanal), normalize=true (norm -1 dBFS)
		const minPosX = tableObjet[lsgrp[0]].posX;
		const rt = await window.api.renderGroupWidthSoX(
			lsgrp, JSON.stringify(tableObjet), minPosX, true, true
		);

		document.getElementById("sliderLParam").style.width = "100%";
		document.getElementById("popupLoader").style.display = "none";

		// Dialog de sauvegarde
		const suggested = window.api.joinPath(
			toAbsPath(paramProjet.audioPath), 'partition-spat.wav'
		);
		const destPath = await window.api.showSaveDialog(suggested);
		if (!destPath) return;

		await window.api.copyFileToPath(rt.output, destPath);

	} catch (e) {
		console.error('[exportPartSpat] erreur:', e.message || e);
		document.getElementById("popupLoader").style.display = "none";
	}
}
function exportToSeq(refGrp){
	var autoGain="";
	for(i=0;i<gainPoints.length;i++){
		autoGain=autoGain+((gainPoints[i].X/18).toFixed(2))+","+((100-gainPoints[i].Y)*0.05).toFixed(2)+";";
	}
	autoGain=autoGain.substring(0,autoGain.length-1);
	var txt=toAbsPath(audioDirectory)+"\n"+spat3D+"\n"+spat3DCanaux+"\n"+contextAudio.sampleRate+"\n"+autoGain+"\n";
	var nfilesave=[];
	var ratioT=(720/12960);
	var offsetPiste=1;
	var track=1;
	nfilesave=[].concat(refGrp);
	// Tri par posX uniquement : le 1er item = référence temporelle dans le script Lua
	// (offsetpos = position du 1er item). Un tri par piste causerait des positions
	// négatives pour les items temporellement antérieurs aux items de piste 1.
	nfilesave.sort((a, b) => tableObjet[a].posX - tableObjet[b].posX);
	for(let i in nfilesave){
		if(tableObjet[nfilesave[i]].etat==1 && tableObjet[nfilesave[i]].file && tableObjet[nfilesave[i]].class==1 && tableObjet[nfilesave[i]].type<24){
			if(refGrp.length>0){
				track=tableObjet[nfilesave[i]].piste+offsetPiste;
			}
			txt=txt+tableObjet[nfilesave[i]].nom+";"+(tableObjet[nfilesave[i]].objColor.substring(1)+"ff")+";"+tableObjet[nfilesave[i]].id+";"+(tableObjet[nfilesave[i]].piste+offsetPiste)+";"+Math.floor((tableObjet[nfilesave[i]].posX*ratioT)*48000);			
			txt=txt+";"+tableObjet[nfilesave[i]].spT+";"+tableObjet[nfilesave[i]].spX+";"+tableObjet[nfilesave[i]].spY+";"+tableObjet[nfilesave[i]].spZ+";"+tableObjet[nfilesave[i]].spD+"\n";   	
		 }
		
	}
   	window.api.send("toMain", "exportSelect;"+btoa(txt));
}

// ***********************************************************************************************************************
async function actualiseObjets(){
	var lsgrp=[];
	for(i=0;i<tableObjet.length;i++){
		if(tableObjet[i].etat==1 && tableObjet[i].mute==0){
			if (tableObjet[i].file!=="" && tableObjet[i].file!==undefined) {
				if( tableObjet[i].type<23 ){
					lsgrp.push(i);
				}
			}
		}
	}
	if(lsgrp.length===0) return;
	document.getElementById("sliderLParam").style.width="0%";
	document.getElementById("popupLoader").style.display="block";
	var nb=100/lsgrp.length;
	try {
		for (let i=0;i<lsgrp.length;i++){
			// rendu seulement si ce qui touche l'objet a changé ; un objet en échec n'arrête pas les autres
			try { await validerObjetAudio(lsgrp[i]); }
			catch(e) { console.warn('[actualiseObjets] objet'+lsgrp[i], e.message||e); }
			document.getElementById("sliderLParam").style.width=((i+1)*nb)+"%";
		}
	} finally {
		document.getElementById("popupLoader").style.display="none";
	}
}
// -----------------------------------------------------------------------------------------------------------------------


function appendBuffer(context,buffer1, buffer2,audioRate) {
 var numberOfChannels = Math.min( buffer1.numberOfChannels, buffer2.numberOfChannels );
 var tmp = context.createBuffer( numberOfChannels, (buffer1.length + buffer2.length), audioRate );
 for (var i=0; i<numberOfChannels; i++) {
	var channel = tmp.getChannelData(i);
	channel.set( buffer1.getChannelData(i), 0);
	channel.set( buffer2.getChannelData(i), buffer1.length);
 }
 return tmp;
}
function indexFirstObjInGrp(lgrp) {
	var lmin=65535;
	for(let i=0;i<lgrp.length;i++){
		if(tableObjet[lgrp[i]].posX<lmin){
			lmin=tableObjet[lgrp[i]].posX;
			id=i;
		}
	}
	return id;
}

let tempoFilePath = '';
let stretchingFilePath = '';
let tempoPlayerStat = 0;
let stretchingPlayerStat = 0;

async function tempoAudio() {
	const obj = tableObjet[objActif];
	if (!obj || !obj.file || obj.type >= 24) return;
	tempoFilePath = window.api.joinPath(toAbsPath(paramProjet.audioPath), obj.file);
	document.getElementById("sliderTempo").value = 1.00;
	document.getElementById("inpTempo").value = 1.00;
	tempoPlayerStat = 0;
	document.getElementById("tempoPlay").src = "./images/png/lecture.png";
	document.getElementById("tempoAudio").style.display = "block";
}

function playTempoFile() {
	if (tempoPlayerStat === 0) {
		tempoPlayerStat = 1;
		document.getElementById("tempoPlay").src = "./images/png/pauseLect.png";
		const ratio = parseFloat(document.getElementById("sliderTempo").value) || 1.0;
		window.api.playDirectFile(0, tempoFilePath, "vol " + soxVolume + " tempo " + ratio);
	} else {
		tempoPlayerStat = 0;
		document.getElementById("tempoPlay").src = "./images/png/lecture.png";
		window.api.send("toMain", "killPlay");
	}
}

function sliderTempo(){
	document.getElementById("inpTempo").value=document.getElementById("sliderTempo").value;
}
function inpTempo(){
	document.getElementById("sliderTempo").value=document.getElementById("inpTempo").value;
}

async function validTempoAudio() {
	const ratio = parseFloat(document.getElementById("sliderTempo").value);
	if (!tempoFilePath) return;
	const obj = tableObjet[objActif];
	const baseName = obj.file.replace(/\.[^.]+$/, '');
	const suggested = window.api.joinPath(toAbsPath(paramProjet.audioPath), baseName + '-tempo.wav');
	const destPath = await window.api.showSaveDialog(suggested);
	if (!destPath) return;
	if (tempoPlayerStat === 1) { tempoPlayerStat = 0; window.api.send("toMain", "killPlay"); }
	document.getElementById("tempoAudio").style.display = "none";
	document.getElementById("loading").style.display = "block";
	window.api.send("toMain", "processTempo;" + JSON.stringify({ id: objActif, filePath: tempoFilePath, ratio: 1 / ratio, destPath }));
}
function annulTempoAudio() {
	if (tempoPlayerStat === 1) { tempoPlayerStat = 0; window.api.send("toMain", "killPlay"); }
	document.getElementById("tempoAudio").style.display = "none";
}

async function stretchingAudio() {
	const obj = tableObjet[objActif];
	if (!obj || !obj.file || obj.type >= 24) return;
	stretchingFilePath = window.api.joinPath(toAbsPath(paramProjet.audioPath), obj.file);
	document.getElementById("sliderStretching").value = 1.00;
	document.getElementById("inpStretching").value = 1.00;
	document.getElementById("sliderPitch").value = 0;
	document.getElementById("inpPitch").value = 0;
	stretchingPlayerStat = 0;
	document.getElementById("stretchingPlay").src = "./images/png/lecture.png";
	document.getElementById("stretchingAudio").style.display = "block";
}
function playStretchingFile() {
	if (stretchingPlayerStat === 0) {
		stretchingPlayerStat = 1;
		document.getElementById("stretchingPlay").src = "./images/png/pauseLect.png";
		const ratio = parseFloat(document.getElementById("sliderStretching").value) || 1.0;
		const pitch = parseFloat(document.getElementById("sliderPitch").value) || 0;
		let soxFx = "vol " + soxVolume + " speed " + ratio;
		if (pitch !== 0) soxFx += " pitch " + Math.round(pitch * 100);
		window.api.playDirectFile(0, stretchingFilePath, soxFx);
	} else {
		stretchingPlayerStat = 0;
		document.getElementById("stretchingPlay").src = "./images/png/lecture.png";
		window.api.send("toMain", "killPlay");
	}
}
function sliderStretching() {
	document.getElementById("inpStretching").value = document.getElementById("sliderStretching").value;
}
function inpStretching() {
	document.getElementById("sliderStretching").value = document.getElementById("inpStretching").value;
}
function sliderPitch() {
	document.getElementById("inpPitch").value = document.getElementById("sliderPitch").value;
}
function inpPitch() {
	document.getElementById("sliderPitch").value = document.getElementById("inpPitch").value;
}
async function validStretchingAudio() {
	const ratio = parseFloat(document.getElementById("sliderStretching").value);
	const pitch = parseFloat(document.getElementById("sliderPitch").value);
	if (!stretchingFilePath) return;
	const obj = tableObjet[objActif];
	const baseName = obj.file.replace(/\.[^.]+$/, '');
	const suggested = window.api.joinPath(toAbsPath(paramProjet.audioPath), baseName + '-stretching.wav');
	const destPath = await window.api.showSaveDialog(suggested);
	if (!destPath) return;
	if (stretchingPlayerStat === 1) { stretchingPlayerStat = 0; window.api.send("toMain", "killPlay"); }
	document.getElementById("stretchingAudio").style.display = "none";
	document.getElementById("loading").style.display = "block";
	window.api.send("toMain", "processStretching;" + JSON.stringify({ id: objActif, filePath: stretchingFilePath, ratio: 1 / ratio, pitch, destPath }));
}
function annulStretchingAudio() {
	if (stretchingPlayerStat === 1) { stretchingPlayerStat = 0; window.api.send("toMain", "killPlay"); }
	document.getElementById("stretchingAudio").style.display = "none";
}

// ── owExport : répertoire de destination courant (mode 5) ─────────────────────
let owExportDestDir = null;

async function owExportProcess(partitionXML, destDir, grpDir, imgDir) {
    owExportDestDir = destDir;
    const processed   = new Set();
    const audiosManq  = [];
    let   exportCount = 0;
    const TEMP_IDX    = 50000;

    function encB64(str) {
        const bytes = new TextEncoder().encode(str);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
    }
    function tagNum(xml, tag) {
        const m = xml.match(new RegExp('<' + tag + '\\s+value=\'([^\']+)\''));
        if (!m) return null;
        const v = parseFloat(m[1]);
        return isNaN(v) ? null : v;
    }
    function tagStr(xml, tag) {
        const m = xml.match(new RegExp('<' + tag + '\\s+value=\'([^\']+)\''));
        return m ? m[1] : null;
    }

    for (const [block] of partitionXML.matchAll(/<groupe\b[\s\S]*?\/>/g)) {
        const nameM = block.match(/\bname="([^"]+)"/);
        if (!nameM) continue;
        const grpName = nameM[1];
        if (processed.has(grpName)) continue;
        processed.add(grpName);

        // Lire le fichier groupe
        let grpXml = '';
        try {
            const buf = await window.api.readFile(grpDir + '/' + grpName);
            grpXml = new TextDecoder().decode(buf);
        } catch(e) { console.error('owExportProcess groupe absent:', grpName, e); continue; }

        let rewrittenXml = grpXml;

        for (const [objBlock] of grpXml.matchAll(/<objet\b[\s\S]*?<\/objet>/g)) {
            const classM  = objBlock.match(/<class\s+value='([^']+)'/);
            const localIdM = objBlock.match(/<objet\b[^>]*\bid='([^']+)'/);
            if (!localIdM) continue;
            const localId  = localIdM[1];
            const globalId = 'objet' + exportCount;
            exportCount++;

            // Audio class=1 → readSimpleAudioA mode 5
            if (classM && classM[1] === '1') {
                const fileM = objBlock.match(/<file\s+value='([^']+)'/);
                if (fileM) {
                    const envxStr = tagStr(objBlock, 'envx') || '0,1';
                    const envXArr = envxStr.split(',').map(parseFloat);
                    const tfxStr  = tagStr(objBlock, 'tablefx')      || '';
                    const tfxpStr = tagStr(objBlock, 'tablefxparam') || '';
                    tableObjet[TEMP_IDX] = {
                        id: globalId,
                        file: fileM[1],
                        etat: 1, mute: 0, class: 1,
                        debut:         tagNum(objBlock, 'debut')           ?? 0,
                        fin:           tagNum(objBlock, 'fin')             ?? 1,
                        duree:         tagNum(objBlock, 'duree')           ?? 10,
                        detune:        tagNum(objBlock, 'detune')          ?? 0,
                        transposition: tagNum(objBlock, 'transpositionval')?? 1,
                        gain:          tagNum(objBlock, 'gain')            ?? 1,
                        envX: [isNaN(envXArr[0]) ? 0 : envXArr[0], isNaN(envXArr[1]) ? 1 : envXArr[1]],
                        fadeIn:   tagStr(objBlock, 'fadein')  || 'l',
                        fadeOut:  tagStr(objBlock, 'fadeout') || 'l',
                        reverse:  tagStr(objBlock, 'reverse') === 'true',
                        convolver: tagStr(objBlock, 'convolver') || '',
                        tableFx:      tfxStr  ? tfxStr.split(',')  : [],
                        tableFxParam: tfxpStr ? tfxpStr.split('/') : [],
                        posX: tagNum(objBlock, 'posx') ?? 0,
                        canaux: 1, rmsdb: 0, flagRevalider: 1
                    };
                    try {
                        await readSimpleAudioA(TEMP_IDX, 5);
                    } catch(e) {
                        console.error('owExportProcess audio:', globalId, e);
                        audiosManq.push(grpName + ' / ' + globalId + ' — ' + (e.message || e));
                    }
                    delete tableObjet[TEMP_IDX];
                }
            }

            // Image type=23
            const typeM = objBlock.match(/<type\s+value='([^']+)'/);
            if (typeM && typeM[1] === '23') {
                const imagM = objBlock.match(/<imag\s+value='([^']+)'/);
                if (imagM && imagM[1]) {
                    window.api.send('toMain', 'owExportCopyImage;' + imgDir + ';' + destDir + ';' + imagM[1]);
                }
            }

            // Réécrire id local → global
            rewrittenXml = rewrittenXml.replace(
                new RegExp(`(<objet\\b[^>]*\\bid=')${localId}(')`), `$1${globalId}$2`
            );
        }

        // Envoyer XML réécrit + copie SVG
        window.api.send('toMain', 'owExportWriteGroup;' + destDir + ';' + grpName + ';' + encB64(rewrittenXml));
        const svgName = grpName.replace(/\.xml$/i, '.svg');
        window.api.send('toMain', 'owExportCopySvg;' + imgDir + ';' + destDir + ';' + svgName);
    }

    owExportDestDir = null;
    let doneMsg = 'owExportFinalDone;' + destDir;
    if (audiosManq.length) doneMsg += ';ERRORS;' + audiosManq.join('\n');
    window.api.send('toMain', doneMsg);
}

