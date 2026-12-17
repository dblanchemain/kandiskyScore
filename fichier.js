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



// Version de l'application (lue dans package.json via preload.js).
// Elle est écrite dans l'attribut version de <kandiskyscore> à chaque sauvegarde.
const KANDISKYSCORE_VERSION = (window.api && window.api.appVersion) || "2.4.0";
// Version attribuée aux fichiers enregistrés avant l'ajout de l'attribut version.
const VERSION_FICHIER_ANCIEN = "0.0.0";

function _tagVal(el, tag, def) {
  var t = el.getElementsByTagName(tag)[0];
  return t ? t.getAttribute("value") : (def !== undefined ? def : null);
}
var versionProjet = "";

/* ******************************************* Versions ****************************************************************** */
// Compare deux versions "majeur.mineur.correctif" : renvoie -1 si a<b, 0 si a==b, 1 si a>b.
// Les segments absents valent 0 ("2.3" == "2.3.0").
function compareVersions(a, b) {
	var pa = String(a || VERSION_FICHIER_ANCIEN).split('.').map(n => parseInt(n, 10) || 0);
	var pb = String(b || VERSION_FICHIER_ANCIEN).split('.').map(n => parseInt(n, 10) || 0);
	for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
		var x = pa[i] || 0, y = pb[i] || 0;
		if (x != y) return x < y ? -1 : 1;
	}
	return 0;
}
// Vrai si le projet chargé a été enregistré avec une version antérieure à v.
// Exemple : if(projetAvant("2.4.0")){ ...ancien comportement... }
function projetAvant(v) {
	return compareVersions(versionProjet, v) < 0;
}
// Lit la version d'un document chargé (racine <kandiskyscore>).
function versionFichier(root) {
	return (root && root.getAttribute("version")) || VERSION_FICHIER_ANCIEN;
}

// Migrations appliquées au XML au chargement, avant sa lecture.
// Chaque entrée s'applique aux fichiers dont la version est strictement inférieure à `version`.
// Les entrées doivent être classées par version croissante.
// `migrer(root)` reçoit l'élément <kandiskyscore> et le modifie en place.
// Exemple :
//   { version: "2.4.0", migrer: (root) => {
//       for (const o of root.getElementsByTagName("objet")) { /* renommer une balise, valeur par défaut... */ }
//   } },
const MIGRATIONS_PROJET = [
];

// Vérifie la version d'un fichier chargé et applique les migrations nécessaires.
// Renvoie la version d'origine du fichier.
function migrerFichier(root) {
	var v = versionFichier(root);
	if (compareVersions(v, KANDISKYSCORE_VERSION) > 0) {
		console.warn("[version] fichier enregistré avec KandiskyScore " + v + ", application en " + KANDISKYSCORE_VERSION);
		alert("Ce fichier a été enregistré avec KandiskyScore " + v + ", plus récent que cette version (" + KANDISKYSCORE_VERSION + ").\nCertains éléments peuvent être ignorés ou mal interprétés.");
	}
	for (const m of MIGRATIONS_PROJET) {
		if (compareVersions(v, m.version) < 0) {
			try { m.migrer(root); console.log("[version] migration " + m.version + " appliquée (fichier " + v + ")"); }
			catch (e) { console.error("[version] échec de la migration " + m.version + " :", e); }
		}
	}
	return v;
}

/* ******************************************* Fichiers ****************************************************************** */
function defObjGrp(id,nbobjets,cla) {
	var txt="";
	if(id.etat==1){
		txt=txt+"<objet id='objet"+nbobjets+"'>\n\
		<baseposy value='"+id.basePosY+"'></baseposy>\n\
		<bkgcolor value='"+id.bkgColor+"'></bkgcolor>\n\
		<bkgheight value='"+id.bkgHeight+"'></bkgheight>\n\
		<bkgimg value='"+id.bkgImg+"'></bkgimg>\n\
		<bkgtrp value='"+id.bkgTrp+"'></bkgtrp>\n\
		<bkgwidth value='"+id.bkgWidth+"'></bkgwidth>\n\
		<bkgopacity value='"+id.bkgOpacity+"'></bkgopacity>\n\
		<borderbc value='"+id.borderBc+"'></borderbc>\n\
		<borderbr value='"+id.borderBr+"'></borderbr>\n\
		<borderbs value='"+id.borderBs+"'></borderbs>\n\
		<borderbw value='"+id.borderBw+"'></borderbw>\n\
		<borderdc value='"+id.borderDc+"'></borderdc>\n\
		<borderdr value='"+id.borderDr+"'></borderdr>\n\
		<borderds value='"+id.borderDs+"'></borderds>\n\
		<borderdw value='"+id.borderDw+"'></borderdw>\n\
		<bordergc value='"+id.borderGc+"'></bordergc>\n\
		<bordergr value='"+id.borderGr+"'></bordergr>\n\
		<bordergs value='"+id.borderGs+"'></bordergs>\n\
		<bordergw value='"+id.borderGw+"'></bordergw>\n\
		<borderhc value='"+id.borderHc+"'></borderhc>\n\
		<borderhr value='"+id.borderHr+"'></borderhr>\n\
		<borderhs value='"+id.borderHs+"'></borderhs>\n\
		<borderhw value='"+id.borderHw+"'></borderhw>\n\
		<buffer value='"+id.buffer+"'></buffer>\n";
		if(parseInt(id.type)==13){
			txt=txt+"		<buffer2 value='"+id.buffer2+"'></buffer2>\n";
		}
		txt=txt+"		<canaux value='"+id.canaux+"'></canaux>\n";
		txt=txt+"		<class value='"+cla+"'></class>\n";
		if(cla==1){
			txt=txt+"		<convolver value='"+id.convolver+"'></convolver>\n";
		}
		txt=txt+"		<cx value='"+id.cx+"'></cx>\n\
		<cy  value='"+id.cy+"'></cy>\n\
		<debut value='"+id.debut+"'></debut>\n\
		<detune value='"+id.detune+"'></detune>\n\
		<duree value='"+id.duree+"'></duree>\n\
		<fadein value='"+id.fadeIn+"'></fadein>\n\
		<fadeout value='"+id.fadeOut+"'></fadeout>\n\
		<envx value='"+id.envX+"'></envx>\n\
		<etat value='1'></etat>\n\
		<file value='"+id.file+"'></file>\n\
		<fin value='"+id.fin+"'></fin>\n\
		<flagtranspo value='"+id.flagTranspo+"'></flagtranspo>\n\
		<transpositionval value='"+(id.transposition||1)+"'></transpositionval>\n\
		<gain value='"+id.gain+"'></gain>\n\
		<groupe value='"+id.groupe+"'></groupe>\n\
		<height value='"+id.height+"'></height>\n";
		if(parseInt(id.type)==23){
			txt=txt+"		<imag value='"+id.img+"'></imag>\n";
		}
		txt=txt+"		<margeg value='"+id.margeG+"'></margeg>\n\
		<margeh value='"+id.margeH+"'></margeh>\n\
		<mute value='"+id.mute+"'></mute>\n\
		<nom value='"+id.nom+"'></nom>\n\
		<objborderc value='"+id.objBorderC+"'></objborderc>\n\
		<objborderw value='"+id.objBorderW+"'></objborderw>\n\
		<objcolor value='"+id.objColor+"'></objcolor>\n\
		<objopacity value='"+id.objOpacity+"'></objopacity>\n\
		<piste value='"+id.piste+"'></piste>\n\
		<posx value='"+id.posX+"'></posx>\n\
		<posy value='"+id.posY+"'></posy>\n";
		if(parseInt(id.type)==1){
			txt=txt+"		<r value='"+id.r+"'></r>\n";
		}
		txt=txt+"<reverse value='"+id.reverse+"' ></reverse>\n";
		txt=txt+"<rmsdb value='"+id.rmsdb+"' ></rmsdb>\n";
		if(parseInt(id.type)==23){
		txt=txt+"		   	        <rotation value='"+id.rotate+"'></rotation>\n";
		}
		if(parseInt(id.type)>24){
		txt=txt+"		   	        <rotation value='"+id.rotate+"'></rotation>\n";
		}
		if(parseInt(id.type)==4){
			txt=txt+"		<rx value='"+id.rx+"'></rx>\n\
		<ry value='"+id.ry+"'></ry>\n";
		}
		if(parseInt(id.type)==3){
			txt=txt+"		<rotation value='"+id.rotate+"'></rotation>\n";
		}
		txt=txt+"		<scalex value='"+id.scaleX+"'></scalex>\n\
		<scaley value='"+id.scaleY+"'></scaley>\n";
		if(id.scaleY2){
			txt=txt+"<scaley2 value='"+id.scaleY2+"'></scaley2>\n";
		}
		txt=txt+"<spd value='"+id.spD+"'></spd>\n\
		<spt value='"+id.spT+"'></spt>\n\
		<spx value='"+id.spX+"'></spx>\n\
		<spy value='"+id.spY+"'></spy>\n\
		<spz value='"+id.spZ+"'></spz>\n";
		txt=txt+"		<tablefx value='";
			for(let j=0;j<7;j++){
				txt=txt+id.tableFx[j]+",";
			}
			var newStr = txt.substring(0, txt.length - 1);
			txt=newStr+"'></tablefx>\n";
			txt=txt+"		<tablefxparam value='";
			var txt2="";
			for(let j=0;j<7;j++){
				txt2=txt2+id.tableFxParam[j]+",";
			}
			newStr = txt2.substring(0, txt2.length - 1);
			
			txt=txt+newStr+"'></tablefxparam>\n";
			// tableFxCode (code Faust inline) — stocké en JSON encodé
			if(id.tableFxCode && id.tableFxCode.some(c=>c)){
				txt=txt+"		<tablefxcode value='"+encodeURIComponent(JSON.stringify(id.tableFxCode))+"'></tablefxcode>\n";
			}
			txt=txt+"		<type value='"+id.type+"'></type>\n";
		if(parseInt(id.type)==11){
			txt=txt+"<x1 value='"+id.x1+"'></x1>\n\
			<y1 value='"+id.y1+"'></y1>\n\
			<x2 value='"+id.x2+"'></x2>\n\
			<y2 value='"+id.y2+"'></y2>\n";
		}
		if(parseInt(id.type)==13||parseInt(id.type)==14||parseInt(id.type)==15||parseInt(id.type)==16){
			txt=txt+"<cp1x value='"+(id.cp1x!=null?id.cp1x:30)+"'></cp1x>\n\
			<cp1y value='"+(id.cp1y!=null?id.cp1y:30)+"'></cp1y>\n\
			<cp2x value='"+(id.cp2x!=null?id.cp2x:40)+"'></cp2x>\n\
			<cp2y value='"+(id.cp2y!=null?id.cp2y:30)+"'></cp2y>\n\
			<crvbasew value='"+(id.crvBaseW!=null?id.crvBaseW:50)+"'></crvbasew>\n\
			<crvbaseh value='"+(id.crvBaseH!=null?id.crvBaseH:40)+"'></crvbaseh>\n";
		}
		if(parseInt(id.type)==21 && id.nuagePts){
			txt=txt+"		<nuagepts value='"+id.nuagePts.join(",")+"'></nuagepts>\n";
		}

		txt=txt+"		<width value='"+id.width+"'></width>\n";	
	}
	return txt;
}
function defSymbGrp(id,nbobjets) {
	var txt="";
	if(id.etat==1){
		txt=txt+"<objet id='objet"+nbobjets+"'>\n\
		<baseposy value='"+id.basePosY+"'></baseposy>\n\
		<bkgcolor value='"+id.bkgColor+"'></bkgcolor>\n\
		<bkgheight value='"+id.bkgHeight+"'></bkgheight>\n\
		<bkgimg value='"+id.bkgImg+"'></bkgimg>\n\
		<bkgopacity value='"+id.bkgOpacity+"'></bkgopacity>\n\
		<bkgtrp value='"+id.bkgTrp+"'></bkgtrp>\n\
		<bkgwidth value='"+id.bkgWidth+"'></bkgwidth>\n\
		<borderbc value='"+id.borderBc+"'></borderbc>\n\
		<borderbr value='"+id.borderBr+"'></borderbr>\n\
		<borderbs value='"+id.borderBs+"'></borderbs>\n\
		<borderbw value='"+id.borderBw+"'></borderbw>\n\
		<borderdc value='"+id.borderDc+"'></borderdc>\n\
		<borderdr value='"+id.borderDr+"'></borderdr>\n\
		<borderds value='"+id.borderDs+"'></borderds>\n\
		<borderdw value='"+id.borderDw+"'></borderdw>\n\
		<bordergc value='"+id.borderGc+"'></bordergc>\n\
		<bordergr value='"+id.borderGr+"'></bordergr>\n\
		<bordergs value='"+id.borderGs+"'></bordergs>\n\
		<bordergw value='"+id.borderGw+"'></bordergw>\n\
		<borderhc value='"+id.borderHc+"'></borderhc>\n\
		<borderhr value='"+id.borderHr+"'></borderhr>\n\
		<borderhs value='"+id.borderHs+"'></borderhs>\n\
		<borderhw value='"+id.borderHw+"'></borderhw>\n\
		<class value='3'></class>\n\
		<etat value='1'></etat>\n\
		<groupe value='"+id.groupe+"'></groupe>\n\
		<height value='"+id.height+"'></height>\n\
		<margeg value='"+id.margeG+"'></margeg>\n\
		<margeh value='"+id.margeH+"'></margeh>\n\
		<nom value=\""+id.nom+"\"></nom>\n\
		<objborderc  value='"+id.objBorderC+"'></objborderc>\n\
		<objborderw  value='"+id.objBorderW+"'></objborderw>\n\
		<objcolor value='"+id.objColor+"'></objcolor>\n\
		<objopacity value='"+id.objOpacity+"'></objopacity>\n\
		<posx value='"+(isFinite(id.posX)?id.posX:0)+"'></posx>\n\
		<posy value='"+(isFinite(id.posY)?id.posY:0)+"'></posy>\n\
		<rotate value='"+(isFinite(id.rotate)?id.rotate:0)+"'></rotate>\n\
		<scalex value='"+(isFinite(id.scaleX)?id.scaleX:1)+"'></scalex>\n\
		<scaley value='"+(isFinite(id.scaleY)?id.scaleY:1)+"'></scaley>\n";
		if(id.scaleY2){
			txt=txt+"		<scaley2 value='"+id.scaleY2+"'></scaley2>\n";
		}
		txt=txt+"		<type value='"+id.type+"'></type>\n\
		<x1 value='"+(isFinite(id.x1)?id.x1:0)+"'></x1>\n\
			<y1 value='"+(isFinite(id.y1)?id.y1:0)+"'></y1>\n\
			<x2 value='"+(isFinite(id.x2)?id.x2:94)+"'></x2>\n\
			<y2 value='"+(isFinite(id.y2)?id.y2:0)+"'></y2>\n\
		<width value='"+id.width+"'></width>\n";
		if(parseInt(id.type)==69||parseInt(id.type)==70){
			txt=txt+"<x3 value='"+(id.x3||0)+"'></x3>\n\
			<y3 value='"+(id.y3||0)+"'></y3>\n\
			<x4 value='"+(id.x4||0)+"'></x4>\n\
			<y4 value='"+(id.y4||0)+"'></y4>\n";
		}
		if(parseInt(id.type)==19||parseInt(id.type)==20||parseInt(id.type)==71||parseInt(id.type)==72){
			txt=txt+"<x3 value='"+(id.x3||0)+"'></x3>\n\
			<y3 value='"+(id.y3||0)+"'></y3>\n";
		}
		if(parseInt(id.type)==25){
			txt=txt+"<curveh value='"+(id.curveH!==undefined?id.curveH:10)+"'></curveh>\n";
		}
		if(parseInt(id.type)==26){
			txt=txt+"<openh value='"+(id.openH!==undefined?id.openH:4)+"'></openh>\n";
		}
	}
	return txt;
}
function defGrpGrp(id,nbobjets,i) {
	lsgrp=[];
	var txt="";
	txt=txt+"<objet id='grp"+nbobjets+"'>\n\
	<baseposy value='"+id.basePosY+"'></baseposy>\n\
	<bkgcolor value='"+id.bkgColor+"'></bkgcolor>\n\
	<bkgheight value='"+id.bkgHeight+"'></bkgheight>\n\
	<bkgimg value='"+id.bkgImg+"'></bkgimg>\n\
	<bkgopacity value='"+id.bkgOpacity+"'></bkgopacity>\n\
	<bkgtrp value='"+id.bkgTrp+"'></bkgtrp>\n\
	<bkgwidth value='"+id.bkgWidth+"'></bkgwidth>\n\
	<borderbc value='"+id.borderBc+"'></borderbc>\n\
	<borderbr value='"+id.borderBr+"'></borderbr>\n\
	<borderbs value='"+id.borderBs+"'></borderbs>\n\
	<borderbw value='"+id.borderBw+"'></borderbw>\n\
	<borderdc value='"+id.borderDc+"'></borderdc>\n\
	<borderdr value='"+id.borderDr+"'></borderdr>\n\
	<borderds value='"+id.borderDs+"'></borderds>\n\
	<borderdw value='"+id.borderDw+"'></borderdw>\n\
	<bordergc value='"+id.borderGc+"'></bordergc>\n\
	<bordergr value='"+id.borderGr+"'></bordergr>\n\
	<bordergs value='"+id.borderGs+"'></bordergs>\n\
	<bordergw value='"+id.borderGw+"'></bordergw>\n\
	<borderhc value='"+id.borderHc+"'></borderhc>\n\
	<borderhr value='"+id.borderHr+"'></borderhr>\n\
	<borderhs value='"+id.borderHs+"'></borderhs>\n\
	<borderhw value='"+id.borderHw+"'></borderhw>\n\
	<class value='4'></class>\n\
	<etat value='1'></etat>\n\
	<groupe value='"+id.groupe+"'></groupe>\n\
	<height value='"+id.height+"'></height>\n\
	<margeg value='"+id.margeG+"'></margeg>\n\
	<margeh value='"+id.margeH+"'></margeh>\n\
	<nom value='"+id.nom+"'></nom>\n\
	<liste value='"+id.liste+"'></liste>\n\
	<piste value='"+id.piste+"'></piste>\n\
	<posx value='"+id.posX+"'></posx>\n\
	<posy value='"+id.posY+"'></posy>\n\
	<width value='"+id.width+"'></width>\n\
	</objet>\n";

	return txt;

}
function defProjetConf(txt) {
	txt=txt+"<general>\n\
	<name value='"+paramProjet.name+"'></name>\n\
	<start value='"+paramProjet.start+"'></start>\n\
	<end value='"+paramProjet.end+"'></end>\n\
	<comment value='"+paramProjet.comment+"'></comment>\n\
	<path value='"+paramProjet.path+"'></path>\n\
	<audiopath value='"+paramProjet.audioPath+"'></audiopath>\n\
	<imgpath value='"+paramProjet.imgPath+"'></imgpath>\n\
	<greffon3d value='"+paramProjet.greffon3D+"'></greffon3d>\n\
	<channels value='"+paramProjet.greffonC+"'></channels>\n\
	<regle value='"+paramProjet.regle+"'></regle>\n\
	<mesure value='"+paramProjet.mesure+"'></mesure>\n\
	<grille value='"+paramProjet.grille+"'></grille>\n\
	<spaceseconde value='"+paramProjet.spaceSeconde+"'></spaceseconde>\n\
	<winwidth value='"+paramProjet.width+"'></winwidth>\n\
	<winheight value='"+paramProjet.height+"'></winheight>\n\
	<zoom value='"+paramProjet.zoom+"'></zoom>\n\
	<svgregle value='"+paramProjet.svgRegle+"'></svgregle>\n\
	<svgmesure value='"+paramProjet.svgMesure+"'></svgmesure>\n\
	<svggrille value='"+paramProjet.svgGrille+"'></svggrille>\n\
	<svgseconde value='"+paramProjet.svgSeconde+"'></svgseconde>\n\
	<spatmode value='"+(paramProjet.spatMode||"vbap3d")+"'></spatmode>\n\
	<hoadorder value='"+(paramProjet.hoaOrder||3)+"'></hoadorder>\n\
	<exportambix value='"+(paramProjet.exportAmbiX?1:0)+"'></exportambix>\n\
	<dureepartition value='"+(parseInt(paramProjet.duree)||720)+"'></dureepartition>\n\
	<tempopoints value='"+tempoPoints.map(p=>p.id+":"+p.X+":"+p.Y).join(";")+"'></tempopoints>\n\
	<gainpoints value='"+gainPoints.map(p=>p.id+":"+p.X+":"+p.Y).join(";")+"'></gainpoints>\n\
	</general>\n";
	txt=txt+"<interface>\n\
	<palettebkg value='"+paletteBkg+"'></palettebkg>\n\
 	<fontpalette value='"+fontPalette+"'></fontpalette>\n\
 	<fontpalettesize value='"+fontPaletteSize+"'></fontpalettesize>\n\
 	<separateurpalette value='"+separateurPalette+"'></separateurpalette>\n\
 	<bkginfo value='"+bkgInfo+"'></bkginfo>\n\
 	<fontinfosize value='"+fontInfoSize+"'></fontinfosize>\n\
 	<fontinfocolor value='"+fontInfoColor+"'></fontinfocolor>\n\
 	<reglebackground value='"+regleBackground+"'></reglebackground>\n\
 	<reglefontsize value='"+regleFontSize+"'></reglefontsize>\n\
 	<regleFontColor value='"+regleFontColor+"'></regleFontColor>\n\
 	<intervalbackground value='"+intervalBackground+"'></intervalbackground>\n\
 	<intervalfontsize value='"+intervalFontSize+"'></intervalfontsize>\n\
 	<fontintervalcolor value='"+fontIntervalColor+"'></fontintervalcolor>\n\
 	<workspacebkg value='"+workSpaceBkg+"'></workspacebkg>\n\
 	<spacegrilleopacity value='"+spaceGrilleOpacity+"'></spacegrilleopacity>\n\
 	<colorgrille value='"+colorGrille+"'></colorgrille>\n\
 	<suiveurbkg value='"+suiveurBkg+"'></suiveurbkg>\n\
 	<popuptitrebkg value='"+popupTitreBkg+"'></popuptitrebkg>\n\
 	<popupheaderfontsize value='"+popupHeaderFontSize+"'></popupheaderfontsize>\n\
 	<popupfonttitreColor value='"+popupFontTitreColor+"'></popupFontTitreColor>\n\
 	<popupfontcolor value='"+popupFontColor+"'></popupfontcolor>\n\
 	<popupbkgcolor value='"+popupBkgColor+"'></popupbkgcolor>\n\
 	<popupfontsize value='"+popupFontSize+"'></popupfontsize>\n\
 	<popupongletfontcolor value='"+popupOngletFontColor+"'></popupongletfontcolor>\n\
 	<popupfontongletsize value='"+popupFontOngletSize+"'></popupfontongletsize>\n\
 	<popupongletbkg value='"+popupOngletBkg+"'></popupongletbkg>\n\
 	<popupongletactifbkg value='"+popupOngletActifBkg+"'></popupongletactifbkg>\n\
 	<lang value='"+lang+"'></lang>\n\
	</interface>\n";
	txt=txt+"<palette>\n\
	<palettedisque value='"+paletteDisque+"'></palettedisque>\n\
	<palettecarre value='"+paletteCarre+"'></palettecarre>\n\
	<palettetriangle value='"+paletteTriangle+"'></palettetriangle>\n\
	<paletteellipse value='"+paletteEllipse+"'></paletteellipse>\n\
	<paletterectangle value='"+paletteRectangle+"'></paletterectangle>\n\
	<palettetrianglelong value='"+paletteTrianglelong+"'></palettetrianglelong>\n\
	<paletterondlong value='"+paletteRondlong+"'></paletterondlong>\n\
	<palettecarrelong value='"+paletteCarrelong+"'></palettecarrelong>\n\
	<palettecrescendo value='"+paletteCrescendo+"'></palettecrescendo>\n\
	<paletteligne value='"+paletteLigne+"'></paletteligne>\n\
	<paletteglissando value='"+paletteGlissando+"'></paletteglissando>\n\
	<paletteblock value='"+paletteBlock+"'></paletteblock>\n\
	<palettedecresc value='"+paletteDecresc+"'></palettedecresc>\n\
	<palettedecrescb value='"+paletteDecrescb+"'></palettedecrescb>\n\
	<palettecresc value='"+paletteCresc+"'></palettecresc>\n\
	<paletteCrescb value='"+paletteCrescb+"'></palettecrescb>\n\
	<paletteagregat value='"+paletteAgregat+"'></paletteagregat>\n\
	<palettearpege value='"+paletteArpege+"'></palettearpege>\n\
	<palettemultilignes value='"+paletteMultilignes+"'></palettemultilignes>\n\
	<palettenuage value='"+paletteNuage+"'></palettenuage>\n\
	<palettetexture value='"+paletteTexture+"'></palettetexture>\n\
	<paletteimage value='"+paletteImage+"'></paletteimage>\n\
	<palettesymb value='"+paletteSymb+"'></palettesymb>\n\
	<palettefleche value='"+paletteFleche+"'></palettefleche>\n\
	<palettemarque1 value='"+paletteMarque1+"'></palettemarque1>\n\
	<palettemarque2 value='"+paletteMarque2+"'></palettemarque2>\n\
	<palettelecteur value='"+paletteLecteur+"'></palettelecteur>\n\
	</palette>\n";
	txt=txt+"<externe>\n\
	<externeeditor value='"+editor+"'></externeeditor>\n\
	<externedaw value='"+daw+"'></externedaw>\n\
	<externecmddaw value='"+cmdDaw+"'></externecmddaw>\n\
	<externepdfpage value='"+pdfPage+"'></externepdfpage>\n\
	<externepdflandscape value='"+pdfLandscape+"'></externepdflandscape>\n\
	<externepdfscale value='"+pdfScale+"'></externepdfscale>\n\
	<externepdftop value='"+pdfMgTop+"'></externepdftop>\n\
	<externepdfbot value='"+pdfMgBot+"'></externepdfbot>\n\
	<externepdfleft value='"+pdfMgLeft+"'></externepdfleft>\n\
	<externepdfright value='"+pdfMgRight+"'></externepdfright>\n\
	<externepdfbkg value='"+pdfBkg+"'></externepdfbkg>\n\
	<externeaudioedit value='"+editAudioCmd+"'></externeaudioedit>\n\
	<externeinterpretorpath value='"+interpretorPath+"'></externeinterpretorpath>\n\
	<externemcmidikeyboardpath value='"+mcMidiKeyboardPath+"'></externemcmidikeyboardpath>\n\
	<externemcmidiplayerpath value='"+mcMidiPlayerPath+"'></externemcmidiplayerpath>\n\
	<externelv2paths value='"+encodeURIComponent(lv2Paths||'')+"'></externelv2paths>\n\
	<externevst3paths value='"+encodeURIComponent(vst3Paths||'')+"'></externevst3paths>\n\
	</externe>\n";
	return txt;
}
function saveProjet(t){
	saveProjetA(t,0,tableObjet);
}
function saveProjetA(t,offset,tabgrp,svgB64){
	var obj=document.getElementById("fichierSave");
	var txt="<?xml version='1.0' encoding='UTF-8' ?>\n<kandiskyscore version='"+KANDISKYSCORE_VERSION+"'>\n";
	if(t!=2){
		txt=defProjetConf(txt);
	}
	if(t==2){
		txt=txt+"<dirorg dir='"+paramProjet.audioPath+"'></dirorg>\n";
		txt=txt+"<zoomscale value='"+zoomScale+"'></zoomscale>\n";
	}
	
	var lsgrp=[];
	let j=0;
	for(let i=0;i<tabgrp.length;i++){
		if(tabgrp[i].etat==1){
			lsgrp[i]=j;
			j++;
		}
	}
	// Mapping indice global tableObjet → position locale dans tabgrp
	var globalToLocal={};
	for(let i=0;i<tabgrp.length;i++){
		if(tabgrp[i] && tabgrp[i].id){
			var gidx=parseInt(tabgrp[i].id.replace(/^objet|^grp/,''));
			if(!isNaN(gidx)){
				globalToLocal[gidx]=i;
			}
		}
	}
	var ntable=[];
	ntable=structuredClone(tabgrp);

	for(let i=0;i<ntable.length;i++){

		if(ntable[i].etat==1 && (ntable[i].class==4)){

			var lst=[].concat(ntable[i].liste);
			var k=[];
			for(let j=0;j<lst.length;j++){
				if(ntable[i].etat==1){
					var localPos=(t==2)?globalToLocal[lst[j]]:lst[j];
					if(localPos!==undefined){
						k.push(lsgrp[localPos]);
					}
				}
			}
			ntable[i].liste=[].concat(k);
		}
	}
	for(let i=0;i<ntable.length;i++){
		if(ntable[i].etat==1){
			switch (ntable[i].class){
				case 1:
					txt=txt+defObjGrp(ntable[i],lsgrp[i],ntable[i].class);
					txt=txt+"		</objet>\n";
					break;
				case 2:
					txt=txt+defObjGrp(ntable[i],lsgrp[i],2);
					break;
				case 3:
					txt=txt+defSymbGrp(ntable[i],lsgrp[i]);
					txt=txt+"		</objet>\n";
					break;
				case 4:
					txt=txt+defGrpGrp(ntable[i],lsgrp[i],i);
					break;
			}
		}
	}
	txt=txt+"<nbobjets value='"+j+"' ></nbobjets>\n";
	txt=txt+"</kandiskyscore>";
	document.getElementById("fichierSave").innerHTML=txt;	
	//var new_window = window.open(URL.createObjectURL(new Blob([obj.innerHTML], { type: "text/xml" })),'Partition')
	switch(t){
		case "0":
			window.api.send("toMain", "saveModifProjet;"+uena(txt));
			break;
		case "1":
			window.api.send("toMain", "saveModifProjetAs;"+uena(txt));
			break;
		case "2":
			window.api.send("toMain", "saveModifGrp;"+txt);
			break;
	}
}
// ── Import Reaper / Ardour / ADM : fichier projet construit avec les fonctions d'enregistrement habituelles ──
// data = { nom, origine, fichier, nbPistes, audioPath, imgPath, objets: [{ file, canaux, piste, startSec, durSec,
//          debut, fin, transposition, detune, gain, pan, mute, reverse, envX, spat }] } (voir creerProjetImporte dans main.js)
// spat (import ADM) : { spT, spX, spY, spZ, spD }, trajectoire 3D ; sinon le panoramique donne spX.
function importDawFromData(data) {
	const spaceH = spaceHeight || 600;
	const ratio = ratioSpaceHeight || 1;
	const N = Math.max(1, data.nbPistes);
	const objets = data.objets.map((o, i) => {
		const sp = o.spat || { spD: [1], spT: [0], spX: [o.pan], spY: [0], spZ: [0] };
		const posY = (o.piste / (N + 1)) * (spaceH - 40) + 20;   // une ligne par piste Reaper / Ardour
		return {
			basePosY: posY / ratio,
			bkgColor: '#ffffff', bkgHeight: 20, bkgImg: '', bkgOpacity: 1, bkgTrp: true, bkgWidth: 20,
			borderBc: '#000000', borderBr: '0%', borderBs: 'none', borderBw: 0,
			borderDc: '#000000', borderDr: '0%', borderDs: 'none', borderDw: 0,
			borderGc: '#000000', borderGr: '0%', borderGs: 'none', borderGw: 0,
			borderHc: '#000000', borderHr: '0%', borderHs: 'none', borderHw: 0,
			buffer: '', canaux: o.canaux, class: 1, convolver: '', cx: 20, cy: 10,
			debut: o.debut, detune: o.detune, duree: o.durSec, envX: o.envX, etat: 1,
			fadeIn: 'l', fadeOut: 'l', file: o.file, fin: o.fin,
			flagTranspo: o.transposition !== 1 ? 1 : 0, gain: o.gain, groupe: 16777216, height: 20,
			id: 'objet' + i, margeG: 0, margeH: 0, mute: o.mute, nom: 'objet' + i,
			objBorderC: '#008000', objBorderW: 0, objColor: '#4CAF50', objOpacity: 1,
			piste: o.piste, posX: o.startSec * 18, posY: posY, r: 10, reverse: !!o.reverse, rmsdb: -10, rotate: 0,
			rx: 20, ry: 10, scaleX: 1.0, scaleY: 1.0,
			spD: sp.spD, spT: sp.spT, spX: sp.spX, spY: sp.spY, spZ: sp.spZ,
			tableFx: [0, 0, 0, 0, 0, 0, 0], tableFxParam: ['0?0', '0?0', '0?0', '0?0', '0?0', '0?0', '0?0'],
			transposition: o.transposition, type: 1, vueDuree: 0, width: 20
		};
	});
	// Configuration : celle de la session, avec les chemins du nouveau projet,
	// zoom 1, tempo 60 bpm (les positions restent en secondes) et gain par défaut
	const jour = new Date();
	const date = String(jour.getDate()).padStart(2, '0') + String(jour.getMonth() + 1).padStart(2, '0') + jour.getFullYear();
	const savePP = Object.assign({}, paramProjet), saveT = tempoPoints, saveG = gainPoints;
	let txt = "<?xml version='1.0' encoding='UTF-8' ?>\n<kandiskyscore version='" + KANDISKYSCORE_VERSION + "'>\n";
	try {
		// Dispositif de spatialisation : celui de la session, sinon celui de la configuration,
		// sinon anneau8 (sans dispositif, aucun -fx.wav n'est rendu et rien ne s'entend)
		const spat = paramProjet.greffon3D
			? { greffon3D: paramProjet.greffon3D, greffonC: paramProjet.greffonC || 18 }
			: ((typeof spat3D !== 'undefined' && spat3D)
				? { greffon3D: spat3D, greffonC: (typeof spat3DCanaux !== 'undefined' && parseInt(spat3DCanaux)) || 18 }
				: { greffon3D: 'anneau8', greffonC: 8 });
		Object.assign(paramProjet, { name: data.nom, start: date, end: date, comment: 'Import ' + data.origine + ' : ' + data.fichier,
			path: 'kandiskyscore', audioPath: data.audioPath, imgPath: data.imgPath, zoom: 1, duree: data.duree || 720 }, spat);
		const y60 = (240 - 60) * 0.4167;
		const L = (data.duree || 720) * 18;
		tempoPoints = [{ id: 'tmp0', X: 0, Y: y60 }, { id: 'tmp1', X: L, Y: y60 }];
		gainPoints = [{ id: 'gna0', X: 0, Y: 81 }, { id: 'gna1', X: L, Y: 81 }];
		txt = defProjetConf(txt);
	} finally {
		Object.keys(paramProjet).forEach(k => { if (!(k in savePP)) delete paramProjet[k]; });
		Object.assign(paramProjet, savePP);
		tempoPoints = saveT; gainPoints = saveG;
	}
	objets.forEach((o, i) => { txt += defObjGrp(o, i, 1) + "		</objet>\n"; });
	txt += "<nbobjets value='" + objets.length + "' ></nbobjets>\n</kandiskyscore>";
	window.api.send("toMain", "saveImportDaw;" + uena(txt));
}

async function saveGrp() {
	var defgrp=[];
	function collectMembers(idxGrp) {
		var membres = tableObjet[idxGrp].liste;
		for(let i=0;i<membres.length;i++){
			var m = tableObjet[membres[i]];
			if(m && m.etat==1){
				if(m.class==4) collectMembers(membres[i]);
				if(defgrp.indexOf(m)==-1) defgrp.push(m);
			}
		}
	}
	collectMembers(objActif);
	defgrp.push(tableObjet[objActif]);
	let svgB64='';
	try { svgB64 = await vueGrpSvg(0,true); } catch(e) { console.error('[saveGrp] SVG error:',e); }
	if(svgB64) window.api.send("toMain","saveGrpSvgPending;"+svgB64);
	saveProjetA("2",0,defgrp);
}
function loadGrp(path){
	var xhttp = new XMLHttpRequest();
	xhttp.onreadystatechange = async function() {
		if (this.readyState == 4 && this.status == 200) {
			var txt=xhttp.responseText;
			document.getElementById("fichierSave").innerHTML = txt;
			var objXml=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0];
			migrerFichier(objXml);
			// Lire le chemin source depuis <dirorg>
			var dirorgTag=objXml.getElementsByTagName("dirorg")[0];
			var dirorg=dirorgTag ? toAbsPath(dirorgTag.getAttribute("dir")) : null;
			// Construire la liste des fichiers audio depuis les balises <file> des objets
			var tmpbuffer=[];
			var srcIds=[];
			var objets=objXml.getElementsByTagName("objet");
			for(let i=0;i<objets.length;i++){
				var fileTag=objets[i].getElementsByTagName("file")[0];
				if(fileTag){
					var fname=fileTag.getAttribute("value");
					if(fname && fname!="" && tmpbuffer.indexOf(fname)==-1){
						tmpbuffer.push(fname);
					}
				}
				var idAttr=objets[i].getAttribute("id");
				if(idAttr) srcIds.push(parseInt(idAttr.replace("objet","")));
			}
			// Copier les fichiers audio manquants depuis dirorg si nécessaire
			if(dirorg && tmpbuffer.length>0){
				var copyResults=await window.api.copyGrpAudio(tmpbuffer, dirorg, toAbsPath(paramProjet.audioPath));
				copyResults.forEach(function(r){
					if(r.error) console.warn('copyGrpAudio: impossible de copier '+r.file+' — '+r.error);
				});
				// Exclure les fichiers qui n'ont pas pu être copiés ET n'existent pas déjà
				tmpbuffer=tmpbuffer.filter(function(f){
					var r=copyResults.find(function(r){ return r.file===f; });
					return !r || !r.error;
				});
			}
			var dx=(typeof coordClientX!=='undefined') ? coordClientX : (scrollDemo.scrollLeft+Math.round(scrollDemo.clientWidth/2)-204);
			var dy=(typeof coordClientY!=='undefined') ? coordClientY : (scrollDemo2.scrollTop+Math.round(scrollDemo2.clientHeight/2)-94);
			var offset=nbObjets;
			if(dirorg && srcIds.length>0){
				await window.api.copyGrpExports(dirorg, toAbsPath(paramProjet.audioPath), srcIds, offset);
			}
			initTableGrp(0,tmpbuffer,dx,dy);
		}
	};
	xhttp.open("GET", window.api.toFileUrl(path), true);
	xhttp.send();
}
function loadProjet(path) {
	initProject();
	var xhttp = new XMLHttpRequest();
	xhttp.onreadystatechange = function() {
		if (this.readyState == 4 && this.status == 200) {
			var txt=xhttp.responseText;
			document.getElementById("fichierSave").innerHTML = txt;//.replace("\n","");
			versionProjet=migrerFichier(document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0]);
			fileXmlToScore(0,0,0); 
			//var new_window = window.open(URL.createObjectURL(new Blob([document.getElementById("fichierSave").innerHTML], { type: "text/xml" })),'Partition')
		}
	};
	xhttp.open("GET", window.api.toFileUrl(path), true);
	xhttp.send();
}
async function objXmlToScore(id,i) {
	var obj=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0];
	var org=obj.getElementsByTagName("objet")[i];
	tableObjet[id]={
		basePosY:parseFloat(_tagVal(org, "baseposy")),
		bkgColor:_tagVal(org, "bkgcolor"),
		bkgHeight:parseFloat(_tagVal(org, "bkgheight")),
		bkgImg:_tagVal(org, "bkgimg"),
		bkgWidth:parseFloat(_tagVal(org, "bkgwidth")),
		bkgOpacity:parseFloat(_tagVal(org, "bkgopacity")),
		borderBc:_tagVal(org, "borderbc"),
		borderBr:_tagVal(org, "borderbr"),
		borderBs:_tagVal(org, "borderbs"),
		borderBw:parseFloat(_tagVal(org, "borderbw")),
		borderDc:_tagVal(org, "borderdc"),
		borderDr:_tagVal(org, "borderdr"),
		borderDs:_tagVal(org, "borderds"),
		borderDw:parseFloat(_tagVal(org, "borderdw")),
		borderGc:_tagVal(org, "bordergc"),
		borderGr:_tagVal(org, "bordergr"),
		borderGs:_tagVal(org, "bordergs"),
		borderGw:parseFloat(_tagVal(org, "bordergw")),
		borderHc:_tagVal(org, "borderhc"),
		borderHr:_tagVal(org, "borderhr"),
		borderHs:_tagVal(org, "borderhs"),
		borderHw:parseFloat(_tagVal(org, "borderhw")),
		canaux:parseFloat(_tagVal(org, "canaux")),
		class:parseInt(_tagVal(org, "class")),
		convolver:_tagVal(org, "convolver"),
		cx:parseFloat(_tagVal(org, "cx")),
		cy:parseFloat(_tagVal(org, "cy")),
		debut:parseFloat(_tagVal(org, "debut")),
		detune:parseFloat(_tagVal(org, "detune")),
		duree:parseFloat(_tagVal(org, "duree")),
		fadeIn:_tagVal(org, "fadein"),
		fadeOut:(org.getElementsByTagName("fadeout")[0] ? _tagVal(org, "fadeout") : null) || 'l',
		envX:_tagVal(org, "envx", "").split(','),
		etat:parseInt(_tagVal(org, "etat")),
		file:_tagVal(org, "file"),
		fin:parseFloat(_tagVal(org, "fin")),
		flagTranspo:parseInt(_tagVal(org, "flagtranspo")),
		gain:parseFloat(_tagVal(org, "gain")),
		groupe:parseInt(_tagVal(org, "groupe")),
		height:parseFloat(_tagVal(org, "height")),
		id:"objet"+nbObjets,
		margeG:parseFloat(_tagVal(org, "margeg")),
		margeH:parseFloat(_tagVal(org, "margeh")),
		mute:_tagVal(org, "mute"),
		nom:_tagVal(org, "nom"),
		objBorderC:_tagVal(org, "objborderc"),
		objBorderW:parseFloat(_tagVal(org, "objborderw")),
		objColor:_tagVal(org, "objcolor"),
		objOpacity:parseInt(_tagVal(org, "objopacity")),
		piste:parseInt(_tagVal(org, "piste")),
		rmsdb:parseInt(_tagVal(org, "rmsdb")),
		posX:parseFloat(_tagVal(org, "posx")),
		posY:parseFloat(_tagVal(org, "posY")),
		scaleX:parseFloat(_tagVal(org, "scalex")),
		scaleY:parseFloat(_tagVal(org, "scaleY")),
		spD:_tagVal(org, "spd", "").split(','),
		spT:_tagVal(org, "spt", "").split(','),
		spX:_tagVal(org, "spx", "").split(','),
		spY:_tagVal(org, "spy", "").split(','),
		spZ:_tagVal(org, "spz", "").split(','),
		tableFx:_tagVal(org, "tableFx", "").split(','),
		tableFxParam:_tagVal(org, "tableFxParam", "").split(','),
		tableFxCode:(()=>{const raw=_tagVal(org,"tablefxcode",""); try{return raw?JSON.parse(decodeURIComponent(raw)):[];}catch(_){return [];}})(),
		type:parseInt(_tagVal(org, "type")),
		width:parseFloat(_tagVal(org, "width")),
		flagRevalider:0
		};
		
		var np=tableObjet[id].tableFxParam[0].split("&");
		var vp=np[0].split(",");
		
		if(vp.length<2){
			for(k=0;k<7;k++){
				if(tableObjet[id].tableFxParam[k]=='' || tableObjet[id].tableFxParam[k]=='undefined'  || tableObjet[id].tableFxParam[k]=='0' ){
					tableObjet[id].tableFxParam[k]="0?0";
				}else{
					var np=tableObjet[id].tableFxParam[k].split('/');
					var txt="";
					for(m=0;m<np.length;m++){
						txt=txt+np[m]+"/";
					}
					txt=txt.substring(0,txt.length-1);
					tableObjet[id].tableFxParam[k]=txt;
				}
			}
		}
		
		if(tableObjet[id].flagTranspo==1){
			tableObjet[id].transposition=invTransposition(tableObjet[id].posY);
		}else{
			tableObjet[id].transposition=1;
		}
		for(let i=0;i<2;i++){
			tableObjet[id].envX[i]=parseFloat(tableObjet[id].envX[i]);
		}
		var trp=_tagVal(org, "bkgTrp");
		if(trp=="true"){
			tableObjet[id].bkgTrp=true;
		}else{
			tableObjet[id].bkgTrp=false;
		}
		var rv=_tagVal(org, "reverse");
		if(rv=="true"){
			tableObjet[id].reverse=true;
		}else{
			tableObjet[id].reverse=false;
		}
		if(tableObjet[id].type==23){
			tableObjet[id].img=_tagVal(org, "imag");
			tableObjet[id].rotate=_tagVal(org, "rotation");
		}
		if(tableObjet[id].type==3){
			if(org.getElementsByTagName("rotation")[0]){
				tableObjet[id].rotate=_tagVal(org, "rotation");
			}else{
				tableObjet[id].rotate=0;
			}
		}
		if(_tagVal(org, "type")==1){
			tableObjet[id].r=parseFloat(_tagVal(org, "r"));
		}
		if(parseInt(_tagVal(obj.getElementsByTagName("objet")[i], "type"))==4){
			tableObjet[id].rx=_tagVal(org, "rx");
			tableObjet[id].ry=_tagVal(org, "ry");
		}
		if(false){
			var ln=_tagVal(org, "liste");
			var nl=ln.split(',');
			tableObjet[id].liste=[];
			for(let i=0;i<nl.length;i++){
				tableObjet[id].liste[i]=parseInt(nl[i]);
			}
		}
		if(_tagVal(org, "type")==7 || _tagVal(org, "type")==8){
			if(org.getElementsByTagName("scaleY2")[0]){
				tableObjet[id].scaleY2=parseFloat(_tagVal(org, "scaleY2"));
			}
		}
		if(_tagVal(org, "type")==11){
			tableObjet[id].x1=parseFloat(_tagVal(org, "x1"));
			tableObjet[id].y1=parseFloat(_tagVal(org, "y1"));
			tableObjet[id].x2=parseFloat(_tagVal(org, "x2"));
			tableObjet[id].y2=parseFloat(_tagVal(org, "y2"));
		}
	var _tp=_tagVal(org, "type");
	if(_tp==21) tableObjet[id].nuagePts=nuagePtsDepuisTexte(_tagVal(org, "nuagepts"));
	if(_tp==13||_tp==14||_tp==15||_tp==16){
		var _cp1x=org.getElementsByTagName("cp1x")[0]; if(_cp1x)tableObjet[id].cp1x=parseFloat(_cp1x.getAttribute("value"));
		var _cp1y=org.getElementsByTagName("cp1y")[0]; if(_cp1y)tableObjet[id].cp1y=parseFloat(_cp1y.getAttribute("value"));
		var _cp2x=org.getElementsByTagName("cp2x")[0]; if(_cp2x)tableObjet[id].cp2x=parseFloat(_cp2x.getAttribute("value"));
		var _cp2y=org.getElementsByTagName("cp2y")[0]; if(_cp2y)tableObjet[id].cp2y=parseFloat(_cp2y.getAttribute("value"));
		var _crvbw=org.getElementsByTagName("crvbasew")[0]; if(_crvbw)tableObjet[id].crvBaseW=parseFloat(_crvbw.getAttribute("value"));
		var _crvbh=org.getElementsByTagName("crvbaseh")[0]; if(_crvbh)tableObjet[id].crvBaseH=parseFloat(_crvbh.getAttribute("value"));
	}
}
function symbXmlToScore(id,i) {
	var obj=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0];
	var org=obj.getElementsByTagName("objet")[i];
	tableObjet[id]={
		basePosY:parseFloat(_tagVal(org, "baseposy")),
		bkgColor:_tagVal(org, "bkgcolor"),
		bkgHeight:parseFloat(_tagVal(org, "bkgheight")),
		bkgImg:_tagVal(org, "bkgimg"),
		bkgOpacity:parseFloat(_tagVal(org, "bkgopacity")),
		bkgWidth:parseFloat(_tagVal(org, "bkgwidth")),
		borderBc:_tagVal(org, "borderbc"),
		borderBr:_tagVal(org, "borderbr"),
		borderBs:_tagVal(org, "borderbs"),
		borderBw:parseFloat(_tagVal(org, "borderbw")),
		borderDc:_tagVal(org, "borderdc"),
		borderDr:_tagVal(org, "borderdr"),
		borderDs:_tagVal(org, "borderds"),
		borderDw:parseFloat(_tagVal(org, "borderdw")),
		borderGc:_tagVal(org, "bordergc"),
		borderGr:_tagVal(org, "bordergr"),
		borderGs:_tagVal(org, "bordergs"),
		borderGw:parseFloat(_tagVal(org, "bordergw")),
		borderHc:_tagVal(org, "borderhc"),
		borderHr:_tagVal(org, "borderhr"),
		borderHs:_tagVal(org, "borderhs"),
		borderHw:parseFloat(_tagVal(org, "borderhw")),
		class:parseInt(_tagVal(org, "class")),
		etat:_tagVal(org, "etat"),
		groupe:parseInt(_tagVal(org, "groupe")),
		height:parseFloat(_tagVal(org, "height")),
		id:"objet"+nbObjets,
		margeG:parseFloat(_tagVal(org, "margeg")),
		margeH:parseFloat(_tagVal(org, "margeh")),
		nom:_tagVal(org, "nom"),
		objBorderC:_tagVal(org, "objborderc"),
		objBorderW:parseFloat(_tagVal(org, "objborderw")),
		objColor:_tagVal(org, "objcolor"),
		objOpacity:parseFloat(_tagVal(org, "objopacity")),
		posX:parseFloat(_tagVal(org, "posx"))||0,
		posY:parseFloat(_tagVal(org, "posY"))||0,
		rotate:parseFloat(_tagVal(org, "rotate"))||0,
		scaleX:parseFloat(_tagVal(org, "scalex"))||1,
		scaleY:parseFloat(_tagVal(org, "scaley"))||1,
		type:parseInt(_tagVal(org, "type")),
		x1:parseFloat(_tagVal(org, "x1"))||0,
		y1:parseFloat(_tagVal(org, "y1"))||0,
		x2:parseFloat(_tagVal(org, "x2"))||0,
		y2:parseFloat(_tagVal(org, "y2"))||0,
		width:parseFloat(_tagVal(org, "width"))||20
		};
		var _scaley2=org.getElementsByTagName("scaley2")[0];
		tableObjet[id].scaleY2=_scaley2?parseFloat(_scaley2.getAttribute("value")):tableObjet[id].scaleY;
		if(tableObjet[id].type==69||tableObjet[id].type==70){
			tableObjet[id].x3=org.getElementsByTagName("x3")[0]?parseFloat(_tagVal(org, "x3")):undefined;
			tableObjet[id].y3=org.getElementsByTagName("y3")[0]?parseFloat(_tagVal(org, "y3")):undefined;
			tableObjet[id].x4=org.getElementsByTagName("x4")[0]?parseFloat(_tagVal(org, "x4")):undefined;
			tableObjet[id].y4=org.getElementsByTagName("y4")[0]?parseFloat(_tagVal(org, "y4")):undefined;
		}
		if(tableObjet[id].type==19||tableObjet[id].type==20||tableObjet[id].type==71||tableObjet[id].type==72){
			tableObjet[id].x3=org.getElementsByTagName("x3")[0]?parseFloat(_tagVal(org, "x3")):undefined;
			tableObjet[id].y3=org.getElementsByTagName("y3")[0]?parseFloat(_tagVal(org, "y3")):undefined;
		}
		if(tableObjet[id].type==25){
			var _ch=org.getElementsByTagName("curveh")[0];
			tableObjet[id].curveH=_ch?parseFloat(_ch.getAttribute("value")):10;
		}
		if(tableObjet[id].type==26){
			var _oh=org.getElementsByTagName("openh")[0];
			tableObjet[id].openH=_oh?parseFloat(_oh.getAttribute("value")):4;
		}

		var trp=_tagVal(org, "bkgTrp");
		if(trp=="true"){
			tableObjet[id].bkgTrp=true;
		}else{
			tableObjet[id].bkgTrp=false;
		}
}
function grpXmlToScore(id,i,offset) {
	var obj=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0];
	var org=obj.getElementsByTagName("objet")[i];
	tableObjet[id]={
	basePosY:parseFloat(_tagVal(org, "baseposy")),
	bkgColor:_tagVal(org, "bkgcolor"),
	bkgHeight:parseFloat(_tagVal(org, "bkgheight")),
	bkgImg:_tagVal(org, "bkgimg"),
	bkgOpacity:parseFloat(_tagVal(org, "bkgopacity")),
	bkgTrp:_tagVal(org, "bkgtrp"),
	bkgWidth:parseFloat(_tagVal(org, "bkgwidth")),
	borderBc:_tagVal(org, "borderbc"),
	borderBr:_tagVal(org, "borderbr"),
	borderBs:_tagVal(org, "borderbs"),
	borderBw:parseFloat(_tagVal(org, "borderbw")),
	borderDc:_tagVal(org, "borderdc"),
	borderDr:_tagVal(org, "borderdr"),
	borderDs:_tagVal(org, "borderds"),
	borderDw:parseFloat(_tagVal(org, "borderdw")),
	borderGc:_tagVal(org, "bordergc"),
	borderGr:_tagVal(org, "bordergr"),
	borderGs:_tagVal(org, "bordergs"),
	borderGw:parseFloat(_tagVal(org, "bordergw")),
	borderHc:_tagVal(org, "borderhc"),
	borderHr:_tagVal(org, "borderhr"),
	borderHs:_tagVal(org, "borderhs"),
	borderHw:parseFloat(_tagVal(org, "borderhw")),
	class:parseInt(_tagVal(org, "class")),
	etat:_tagVal(org, "etat"),
	groupe:_tagVal(org, "groupe"),
	height:parseFloat(_tagVal(org, "height")),
	id:"grp"+nbObjets,
	margeG:parseFloat(_tagVal(org, "margeg")),
	margeH:parseFloat(_tagVal(org, "margeh")),
	nom:_tagVal(org, "nom"),
	piste:parseInt(_tagVal(org, "piste")),
	posX:parseFloat(_tagVal(org, "posx")),
	posY:parseFloat(_tagVal(org, "posy")),
	width:parseFloat(_tagVal(org, "width"))
	};
	var trp=_tagVal(org, "bkgTrp");
		if(trp=="true"){
			tableObjet[id].bkgTrp=true;
		}else{
			tableObjet[id].bkgTrp=false;
		}
	var ln=_tagVal(org, "liste");
	var nl=ln.split(',');

	tableObjet[id].liste=[];
	for(let i=0;i<nl.length;i++){
		tableObjet[id].liste[i]=parseInt(nl[i])+offset;
	}
}
function syncDelay(milliseconds) {
  var start = new Date().getTime();
  var end = 0;
  while ((end - start) < milliseconds) {
    end = new Date().getTime();
  }
}
function defObjets(i,liste,dx,dy){
	var obj=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0];
			var nb=obj.getElementsByTagName("objet").length;
			for(let i=0;i<nb;i++){
				var cl=parseInt(_tagVal(obj.getElementsByTagName("objet")[i], "class"));
				
				switch(cl){
					case 1:
						objXmlToScore(nbObjets,i);
						tableObjet[nbObjets].posX=tableObjet[nbObjets].posX+dx;
						tableObjet[nbObjets].posY=tableObjet[nbObjets].posY+dy;
						drawObj(nbObjets);
						for(let j=0;j<tableBuffer.length;j++){
							if(tableObjet[nbObjets].file==tableBuffer[j].name){
								tableObjet[nbObjets].bufferId=j;
								tableObjet[nbObjets].duree=tableBuffer[j].buffer.duration;
								break;
							}
						}
						nbObjets++;
						break;
					case 2:
						objXmlToScore(nbObjets,i);
						tableObjet[nbObjets].posX=tableObjet[nbObjets].posX+dx;
						tableObjet[nbObjets].posY=tableObjet[nbObjets].posY+dy;
						drawObj(nbObjets);
						for(let j=0;j<tableBuffer.length;j++){
							if(tableObjet[nbObjets].file==tableBuffer[j].name){
								tableObjet[nbObjets].bufferId=j;
								tableObjet[nbObjets].duree=tableBuffer[j].buffer.duration;
								break;
							}
						}
						document.getElementById(tableObjet[nbObjets].id).id="grp"+nbObjets;
						tableObjet[nbObjets].id="grp"+nbObjets;
						nbObjets++;
						break;
					case 3:
						symbXmlToScore(nbObjets,i);
						tableObjet[nbObjets].posX=tableObjet[nbObjets].posX+dx;
						tableObjet[nbObjets].posY=tableObjet[nbObjets].posY+dy;
						objActif=nbObjets;
						createSymbole2(tableObjet[objActif].type);
						dragElement(document.getElementById(tableObjet[objActif].id));
						document.getElementById(tableObjet[objActif].id).addEventListener('mouseup',selectBkgObj);
						nbObjets++;
						break;
					case 4:
						grpXmlToScore(nbObjets,i,0);
						tableObjet[nbObjets].posX=tableObjet[nbObjets].posX+dx;
						tableObjet[nbObjets].posY=tableObjet[nbObjets].posY+dy;
						for(let k=0;k<tableObjet[nbObjets].liste.length;k++){
							var midx=tableObjet[nbObjets].liste[k];
							if(tableObjet[midx]){
								tableObjet[midx].groupe=nbObjets;
							}
						}
						graphGrp(nbObjets);
						dragElement(document.getElementById(tableObjet[nbObjets].id));
						document.getElementById(tableObjet[nbObjets].id).addEventListener('mouseup',selectBkgObj);
						nbObjets++;
						break;
				}
			}
			var txt=btoa(JSON.stringify({name:paramProjet.name,path:paramProjet.path,audioPath:toAbsPath(paramProjet.audioPath),imgPath:toAbsPath(paramProjet.imgPath),editor,daw,cmdDaw,pdfPage,pdfLandscape,pdfScale,pdfMgTop,pdfMgBot,pdfMgLeft,pdfMgRight,pdfBkg,editAudioCmd,interpretorPath,mcMidiKeyboardPath,mcMidiPlayerPath,lv2Paths,vst3Paths}));
			window.api.send("toMain", 'defExterne;'+txt);
			// Pas d'actualiseObjets() ici : il rendait avant le rechargement des effets LV2/VST3,
			// en même temps que la boucle ci-dessous et sur les mêmes fichiers
			// Reconstruire listeFx LV2+VST3, puis régénérer les -fx.wav (ordre séquentiel obligatoire)
			// Spinner pendant tout le chargement (lecture des sons, effets, rendus)
			const _spinner=document.getElementById("loading");
			_spinner.style.display="block";
			// Barre de progression : avance d'un pas par objet audio régénéré
			const _barre=document.getElementById("popupLoader");
			const _barreVal=document.getElementById("sliderLParam");
			_barreVal.style.width="0%";
			_barre.style.display="block";
			(async()=>{
				// 1. Reconstruire listeFx pour les plugins LV2
				const urisDone = new Set();
				for(let k=0;k<nbObjets;k++){
					const obj=tableObjet[k];
					if(!obj || !obj.tableFx) continue;
					for(const fxKey of obj.tableFx){
						if(fxKey && fxKey.startsWith('lv2:') && !listeFx[fxKey] && !urisDone.has(fxKey)){
							urisDone.add(fxKey);
							const uri=fxKey.slice(4);
							try{
								const info=await window.api.lv2Info(uri);
								const paramname=info.controlPorts.map(p=>p.symbol).join(',');
								const label    =info.controlPorts.map(p=>p.symbol).join(',');
								const defaut   =info.controlPorts.map(p=>`0?${p.def}`).join('/');
								const minS     =info.controlPorts.map(p=>p.min).join(',');
								const maxS     =info.controlPorts.map(p=>p.max).join(',');
								listeFx[fxKey]={
									name:fxKey, displayName:info.name,
									type:'lv2', pluginUri:uri,
									paramname, label, defaut, min:minS, max:maxS,
									interface:buildLv2Interface(fxKey,info.controlPorts),
									width:420, height:Math.max(180,75+info.controlPorts.length*62)
								};
							}catch(e){ console.warn('[LV2 restore]',fxKey,e.message); }
						}
					}
				}
				// Migration : corriger les valeurs par défaut erronées dues au bug swap df/mx de lv2_helper.py
				// (si la valeur initiale d'un port = son max ET son défaut ≠ son max → ancienne valeur fautive)
				for(let k=0;k<nbObjets;k++){
					const obj=tableObjet[k];
					if(!obj || !obj.tableFx) continue;
					for(let si=0;si<obj.tableFx.length;si++){
						const fxKey=obj.tableFx[si];
						if(!fxKey || !fxKey.startsWith('lv2:') || !listeFx[fxKey]) continue;
						const fxDesc=listeFx[fxKey];
						const maxArr=(fxDesc.max||'').split(',');
						const defBlocks=(fxDesc.defaut||'').split('/');
						const stored=obj.tableFxParam[si]||'';
						const paramBlocks=stored.split('/');
						let changed=false;
						for(let pi=0;pi<Math.min(paramBlocks.length,maxArr.length,defBlocks.length);pi++){
							const kfs=paramBlocks[pi].split('&');
							if(kfs.length!==1) continue;  // courbe multi-keyframes → ne pas toucher
							const parts=kfs[0].split('?');
							if(Math.abs(parseFloat(parts[0]||0))>0.001) continue;  // pas à t=0
							const v=parseFloat(parts[1]||0);
							const portMax=parseFloat(maxArr[pi]);
							const portDef=parseFloat((defBlocks[pi]||'0?0').split('?')[1]||0);
							if(!isNaN(portMax)&&!isNaN(portDef)&&Math.abs(v-portMax)<0.001&&Math.abs(portDef-portMax)>0.001){
								kfs[0]=`0?${portDef}?${parts[2]||'0'}`;
								paramBlocks[pi]=kfs.join('&');
								changed=true;
								console.log(`[migration LV2] ${fxDesc.displayName||fxKey} objet${k} port${pi}: ${v} → ${portDef}`);
							}
						}
						if(changed) obj.tableFxParam[si]=paramBlocks.join('/');
					}
				}
				// 2. Reconstruire listeFx pour les plugins VST3
				const done = new Set();
				for(let k=0;k<nbObjets;k++){
					const obj=tableObjet[k];
					if(!obj || !obj.tableFx) continue;
					for(const fxKey of obj.tableFx){
						if(fxKey && fxKey.startsWith('vst3:') && !listeFx[fxKey] && !done.has(fxKey)){
							done.add(fxKey);
							const pluginPath=fxKey.slice(5);
							try{
								const info=await window.api.vst3Info(pluginPath);
								const paramname=info.params.map(p=>p.name).join(',');
								const label    =info.params.map((p,i)=>'vp'+i+'_'+p.name.replace(/[^a-zA-Z0-9]/g,'_')).join(',');
								const defaut   =info.params.map(p=>`0?${p.default}`).join('/');
								const minS     =info.params.map(p=>p.min).join(',');
								const maxS     =info.params.map(p=>p.max).join(',');
								const baseName =pluginPath.split('/').pop().replace(/\.vst3$/,'');
								listeFx[fxKey]={
									name:fxKey, displayName:info.name||baseName,
									type:'vst3', pluginPath,
									paramname, label, defaut, min:minS, max:maxS,
									interface:buildVst3Interface(fxKey,info.params),
									width:420, height:Math.max(180,75+info.params.length*62)
								};
							}catch(e){ console.warn('[VST3 restore]',fxKey,e.message); }
						}
					}
				}
				// 3. Régénérer les -fx.wav une fois les plugins disponibles dans listeFx
				const _aRendre=[];
				for(let k=0;k<nbObjets;k++){
					if(tableObjet[k] && tableObjet[k].class===1 && tableObjet[k].file && tableObjet[k].file!=="") _aRendre.push(k);
				}
				for(let n=0;n<_aRendre.length;n++){
					const k=_aRendre[n];
					try{ await generateFxWavForLoad(k); }
					catch(e){ console.warn('[load] generateFxWavForLoad objet'+k, e.message||e); }
					// readSimpleAudioA masque les deux indicateurs à la fin de chaque rendu
					_spinner.style.display="block";
					_barre.style.display="block";
					_barreVal.style.width=((n+1)*100/_aRendre.length)+"%";
				}
			})().finally(()=>{ _spinner.style.display="none"; _barre.style.display="none"; });
}
function initTableBuffer(i,liste,dx,dy) {
	var _absPath=window.api.joinPath(toAbsPath(paramProjet.audioPath),liste[i]);
	function next() {
		i++;
		if(i<liste.length){ initTableBuffer(i,liste,dx,dy); }
		else { defObjets(i,liste,dx,dy); }
	}
	var request = new XMLHttpRequest();
    request.open('GET', window.api.toFileUrl(_absPath), true);
    request.responseType = 'arraybuffer';
    request.onerror = function() {
    	console.warn('initTableBuffer: fichier introuvable '+liste[i]);
    	next();
    };
    request.onload = function() {
    	contextAudio.decodeAudioData(request.response, function(buffer) {
    		var file=window.api.baseName(_absPath);
    		if(tableBuffer.findIndex(elem=>elem.name===file)===-1){
    			tableBuffer.push({name:file,buffer:buffer});
    		}
    		next();
    	}, function() {
    		console.warn('initTableBuffer: décodage échoué '+liste[i]);
    		next();
    	});
    };
    request.send();
}
function importGrpObjets(obj,nb,offset,dx,dy) {
	var offsetX=0;
	var offsetY=0;
	for(let i=0;i<nb;i++){
		var cl=parseInt(_tagVal(obj.getElementsByTagName("objet")[i], "class"));
		switch(cl){
			case 1:
				objXmlToScore(nbObjets,i);
				if(nbObjets==offset){
					offsetX=tableObjet[nbObjets].posX;
					offsetY=tableObjet[nbObjets].posY;
					tableObjet[nbObjets].posX=dx;
					tableObjet[nbObjets].posY=dy;
				}else{
					tableObjet[nbObjets].posX=(tableObjet[nbObjets].posX-offsetX)+dx;
					tableObjet[nbObjets].posY=(tableObjet[nbObjets].posY-offsetY)+dy;
				}
				drawObj(nbObjets);
				for(let j=0;j<tableBuffer.length;j++){
					if(tableObjet[nbObjets].file==tableBuffer[j].name){
						tableObjet[nbObjets].bufferId=j;
						tableObjet[nbObjets].duree=tableBuffer[j].buffer.duration;
						break;
					}
				}
				nbObjets++;
				break;
			case 2:
				objXmlToScore(nbObjets,i);
				if(nbObjets==offset){
					offsetX=tableObjet[nbObjets].posX;
					offsetY=tableObjet[nbObjets].posY;
					tableObjet[nbObjets].posX=dx;
					tableObjet[nbObjets].posY=dy;
				}else{
					tableObjet[nbObjets].posX=(tableObjet[nbObjets].posX-offsetX)+dx;
					tableObjet[nbObjets].posY=(tableObjet[nbObjets].posY-offsetY)+dy;
				}
				drawObj(nbObjets);
				document.getElementById(tableObjet[nbObjets].id).id="grp"+nbObjets;
				tableObjet[nbObjets].id="grp"+nbObjets;
				nbObjets++;
				break;
			case 3:
				symbXmlToScore(nbObjets,i);
				objActif=nbObjets;
				if(nbObjets==offset){
					offsetX=tableObjet[nbObjets].posX;
					offsetY=tableObjet[nbObjets].posY;
					tableObjet[nbObjets].posX=dx;
					tableObjet[nbObjets].posY=dy;
				}else{
					tableObjet[nbObjets].posX=(tableObjet[nbObjets].posX-offsetX)+dx;
					tableObjet[nbObjets].posY=(tableObjet[nbObjets].posY-offsetY)+dy;
				}
				createSymbole2(tableObjet[nbObjets].type);
				dragElement(document.getElementById(tableObjet[nbObjets].id));
				document.getElementById(tableObjet[nbObjets].id).addEventListener('mouseup',selectBkgObj);
				nbObjets++;
				break;
			case 4:
				grpXmlToScore(nbObjets,i,offset);
				if(nbObjets==offset){
					offsetX=tableObjet[nbObjets].posX;
					offsetY=tableObjet[nbObjets].posY;
					tableObjet[nbObjets].posX=dx;
					tableObjet[nbObjets].posY=dy;
				}else{
					tableObjet[nbObjets].posX=(tableObjet[nbObjets].posX-offsetX)+dx;
					tableObjet[nbObjets].posY=(tableObjet[nbObjets].posY-offsetY)+dy;
				}
				// Mettre à jour le champ groupe des membres pour pointer vers ce groupe
				for(let k=0;k<tableObjet[nbObjets].liste.length;k++){
					var midx=tableObjet[nbObjets].liste[k];
					if(tableObjet[midx]){
						tableObjet[midx].groupe=nbObjets;
					}
				}
				graphGrp(nbObjets);
				dragElement(document.getElementById(tableObjet[nbObjets].id));
				document.getElementById(tableObjet[nbObjets].id).addEventListener('mouseup',selectBkgObj);
				nbObjets++;
				break;
		}
	}
	actualiseObjets();
}
function initTableGrp(i,liste,dx,dy) {
	var obj=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0];
	var offset=nbObjets;
	var nb=obj.getElementsByTagName("objet").length;

	// Si pas de fichiers audio, importer directement les objets
	if(liste.length==0){
		importGrpObjets(obj,nb,offset,dx,dy);
		return;
	}

	var _absPath=window.api.joinPath(toAbsPath(paramProjet.audioPath),liste[i]);
	function next() {
		i++;
		if(i<liste.length){ initTableGrp(i,liste,dx,dy); }
		else { importGrpObjets(obj,nb,offset,dx,dy); }
	}
	var request = new XMLHttpRequest();
    request.open('GET', window.api.toFileUrl(_absPath), true);
    request.responseType = 'arraybuffer';
    request.onerror = function() {
    	console.warn('initTableGrp: fichier introuvable '+liste[i]);
    	next();
    };
    request.onload = function() {
    	contextAudio.decodeAudioData(request.response, function(buffer) {
    		var file=window.api.baseName(_absPath);
    		if(tableBuffer.findIndex(elem=>elem.name===file)===-1){
    			tableBuffer.push({name:file,buffer:buffer});
    		}
    		next();
    	}, function() {
    		console.warn('initTableGrp: décodage échoué '+liste[i]);
    		next();
    	});
    };
	request.send();
}
function fileXmlToScore(offset,dx,dy) {
	nbObjets=offset;
	if(offset==0){
		defProjetConfig();
		defInterfaceConfig();
		defPaletteConfig();
		configPalette();
		defExterneConfig();
		upDateWorkSpace(1);
	}
	if(offset==0){
		// Collecter les fichiers audio depuis le XML avant de créer les objets
		var objXml=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0];
		var tmpbuffer=[];
		var objets=objXml.getElementsByTagName("objet");
		for(let i=0;i<objets.length;i++){
			var fileTag=objets[i].getElementsByTagName("file")[0];
			if(fileTag){
				var fname=fileTag.getAttribute("value");
				if(fname && fname!="" && tmpbuffer.indexOf(fname)==-1){
					tmpbuffer.push(fname);
				}
			}
		}
		if(tmpbuffer.length>0){
			document.getElementById("loading").style.display="block";
			initTableBuffer(0,tmpbuffer,dx,dy);
		}else{
			defObjets(0,[],dx,dy);
		}
	}
}
function drawObj(id) {
	var obj="";
	switch(tableObjet[id].type){
		case 1:
			graphCircle(id);
			break;
		case 2:
			graphCarre(id);
			break;
		case 3:
			graphTriangle(id);
			break;
		case 4:
			graphEllipse(id);
			break;
		case 5:
			graphRectangle(id);
			break;
		case 6:
			graphTriangleLong(id);
			break;
		case 7:
			graphRondLong(id);
			break;
		case 8:
			graphCarreLong(id);
			break;
		case 9:
			graphCrescr(id);
			break;
		case 10:
			graphLigne(id);
			break;
		case 11:
			graphGlissando(id);
			dragElement(document.getElementById('p1'+id));
			dragElement(document.getElementById('sglis'+id));
			break;
		case 12:
			graphBlock(id);
			break;
		case 13:
			graphDecresc(id);
			dragElement(document.getElementById('pcrv1'+id));
			dragElement(document.getElementById('pcrv2'+id));
			dragElement(document.getElementById('plen'+id));
			break;
		case 14:
			graphDecrescb(id);
			dragElement(document.getElementById('pcrv1'+id));
			dragElement(document.getElementById('pcrv2'+id));
			dragElement(document.getElementById('plen'+id));
			break;
		case 15:
			graphCresc(id);
			dragElement(document.getElementById('pcrv1'+id));
			dragElement(document.getElementById('pcrv2'+id));
			dragElement(document.getElementById('plen'+id));
			break;
		case 16:
			graphCrescb(id);
			dragElement(document.getElementById('pcrv1'+id));
			dragElement(document.getElementById('pcrv2'+id));
			dragElement(document.getElementById('plen'+id));
			break;
		case 18:
			graphGroupe(id);
			break;
		case 19:
			graphGroupe(id);
			break;
		case 20:
			graphGroupe(id);
			break;
		case 21:
			graphNuage(id);
			break;
		case 22:
			graphGroupe(id);
			break;
		case 23:
			objActif=id;
			selectObj="objet"+objActif;
			graphImage(imgDirectory+tableObjet[id].img);
			break;
		case 24:
			//graphText(objActif)
			break;
	}
	obj="objet"+id;
	dragElement(document.getElementById(tableObjet[id].id));
	document.getElementById(tableObjet[id].id).addEventListener('mouseup',selectBkgObj);
}
function defProjetConfig() {
	paramProjet={};
	var _ks=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0];
	var obj=_ks.getElementsByTagName("general")[0];
	paramProjet={
		name:_tagVal(obj, "name"),
		start:_tagVal(obj, "start"),
		end:_tagVal(obj, "end"),
		comment:_tagVal(obj, "comment"),
		path:_tagVal(obj, "path"),
		audioPath:_tagVal(obj, "audiopath"),
		imgPath:_tagVal(obj, "imgpath"),
		greffon3D:_tagVal(obj, "greffon3d"),
		greffonC:_tagVal(obj, "channels"),
		regle:JSON.parse(_tagVal(obj, "regle")),
		mesure:JSON.parse(_tagVal(obj, "mesure")),
		grille:JSON.parse(_tagVal(obj, "grille")),
		spaceSeconde:JSON.parse(_tagVal(obj, "spaceseconde")),
		width:_tagVal(obj, "winwidth"),
		height:_tagVal(obj, "winheight"),
		zoom:_tagVal(obj, "zoom"),
		svgRegle:JSON.parse(_tagVal(obj, "svgregle")),
		svgMesure:JSON.parse(_tagVal(obj, "svgmesure")),
		svgGrille:JSON.parse(_tagVal(obj, "svggrille")),
		svgSeconde:JSON.parse(_tagVal(obj, "svgseconde")),
		spatMode: (obj.getElementsByTagName("spatmode")[0] ? _tagVal(obj, "spatmode") : null) || "vbap3d",
		hoaOrder: parseInt(obj.getElementsByTagName("hoadorder")[0] ? _tagVal(obj, "hoadorder") : 3) || 3,
		exportAmbiX: (obj.getElementsByTagName("exportambix")[0] ? _tagVal(obj, "exportambix") : "0") === "1",
		duree: parseInt(obj.getElementsByTagName("dureepartition")[0] ? _tagVal(obj, "dureepartition") : 720) || 720
	};
	importConfigProjet();
	var _ks=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0];
	var _tpEl=_ks.getElementsByTagName("tempopoints")[0];
	if(_tpEl){
		restoreTempoPoints(_tpEl.getAttribute("value"));
	}else{
		var _ty=100-(0.4167*parseFloat(document.getElementById("tempo").value));
		restoreTempoPoints("tmp0:0:"+_ty+";tmp1:"+largeurPartition()+":"+_ty);
	}
	var _gpEl=_ks.getElementsByTagName("gainpoints")[0];
	if(_gpEl){
		restoreGainPoints(_gpEl.getAttribute("value"));
	}else{
		restoreGainPoints("gna0:0:81;gna1:"+largeurPartition()+":81");
	}
	alignerFinCourbes();   // courbes d'un fichier qui ne finiraient pas à la fin de la partition
}

function defInterfaceConfig() {
	var obj=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0].getElementsByTagName("interface")[0];
	paletteBkg = _tagVal(obj, "palettebkg");
	fontPalette = _tagVal(obj, "fontpalette");
	fontPaletteSize = _tagVal(obj, "fontpalettesize");
	separateurPalette = _tagVal(obj, "separateurpalette");
	bkgInfo = _tagVal(obj, "bkginfo");
	fontInfoSize = _tagVal(obj, "fontinfosize");
	fontInfoColor = _tagVal(obj, "fontinfocolor");
	regleBackground = _tagVal(obj, "reglebackground");
	regleFontSize = _tagVal(obj, "reglefontsize");
	regleFontColor = _tagVal(obj, "reglefontcolor");
	intervalBackground = _tagVal(obj, "intervalbackground");
	intervalFontSize = _tagVal(obj, "intervalfontsize");
	fontintervalcolor = _tagVal(obj, "separateurpalette");
	workSpaceBkg = _tagVal(obj, "workspacebkg");
	spaceGrilleOpacity = _tagVal(obj, "spacegrilleopacity");
	colorgrille = _tagVal(obj, "colorgrille");
	suiveurBkg = _tagVal(obj, "suiveurbkg");
	popupTitreBkg = _tagVal(obj, "popuptitrebkg");
	popupHeaderFontSize = _tagVal(obj, "popupheaderfontsize");
	popupFontTitreColor = _tagVal(obj, "popupfonttitrecolor");
	popupFontColor = _tagVal(obj, "popupfontcolor");
	popupBkgColor = _tagVal(obj, "popupbkgcolor");
	popupFontSize = _tagVal(obj, "popupfontsize");
	popupOngletFontColor = _tagVal(obj, "popupongletfontcolor");
	popupFontOngletSize = _tagVal(obj, "popupfontongletsize");
	popupOngletBkg = _tagVal(obj, "popupongletbkg");
	popupOngletActifBkg = _tagVal(obj, "popupongletactifbkg");
	lang = _tagVal(obj, "lang");
	defInterface();
}
function defPaletteConfig() {
	var obj=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0].getElementsByTagName("palette")[0];
	paletteDisque = _tagVal(obj, "palettedisque");
	paletteCarre = _tagVal(obj, "palettecarre");
	paletteTriangle = _tagVal(obj, "palettetriangle");
	paletteEllipse = _tagVal(obj, "paletteellipse");
	paletteRectangle = _tagVal(obj, "paletterectangle");
	paletteTrianglelong = _tagVal(obj, "palettetrianglelong");
	paletteRondlong = _tagVal(obj, "paletterondlong");
	paletteCarrelong = _tagVal(obj, "palettecarrelong");
	paletteCrescendo = _tagVal(obj, "palettecrescendo");
	paletteLigne = _tagVal(obj, "paletteligne");
	paletteGlissando = _tagVal(obj, "paletteglissando");
	paletteBlock = _tagVal(obj, "paletteblock");
	paletteDecresc = _tagVal(obj, "palettedecresc");
	paletteDecrescb = _tagVal(obj, "palettedecrescb");
	paletteCresc = _tagVal(obj, "palettecresc");
	paletteCrescb = _tagVal(obj, "palettecrescb");
	paletteAgregat = _tagVal(obj, "paletteagregat");
	paletteArpege = _tagVal(obj, "palettearpege");
	paletteMultilignes = _tagVal(obj, "palettemultilignes");
	paletteNuage = _tagVal(obj, "palettenuage");
	paletteTexture = _tagVal(obj, "palettetexture");
	paletteImage = _tagVal(obj, "paletteimage");
	paletteSymb = _tagVal(obj, "palettesymb");
	paletteFleche = _tagVal(obj, "palettefleche");
	paletteMarque1 = _tagVal(obj, "palettemarque1");
	paletteMarque2 = _tagVal(obj, "palettemarque2");
	paletteLecteur = _tagVal(obj, "palettelecteur");
}
function defExterneConfig() {
	if(document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0].getElementsByTagName("externe")[0]){
		var obj=document.getElementById("fichierSave").getElementsByTagName("kandiskyscore")[0].getElementsByTagName("externe")[0];
		editor = _tagVal(obj, "externeeditor");
		daw = _tagVal(obj, "externedaw");
		cmdDaw = _tagVal(obj, "externecmddaw");
		pdfPage = _tagVal(obj, "externepdfpage");
		pdfLandscape = _tagVal(obj, "externepdflandscape");
		pdfScale = parseFloat(_tagVal(obj, "externepdfscale"));
		pdfMgTop = parseFloat(_tagVal(obj, "externepdftop"));
		pdfMgBot = parseFloat(_tagVal(obj, "externepdfbot"));
		pdfMgLeft = parseFloat(_tagVal(obj, "externepdfleft"));
		pdfMgRight = parseFloat(_tagVal(obj, "externepdfright"));
		pdfBkg = _tagVal(obj, "externepdfbkg");
		editAudioCmd = _tagVal(obj, "externeaudioedit");
		interpretorPath = _tagVal(obj, "externeinterpretorpath") || '';
		mcMidiKeyboardPath = _tagVal(obj, "externemcmidikeyboardpath") || '';
		mcMidiPlayerPath = _tagVal(obj, "externemcmidiplayerpath") || '';
		lv2Paths  = decodeURIComponent(_tagVal(obj, "externelv2paths")  || '') || _defaultPluginPaths('lv2');
		vst3Paths = decodeURIComponent(_tagVal(obj, "externevst3paths") || '') || _defaultPluginPaths('vst3');
		if(daw=='reaper'){
			document.getElementById("read3d").src="./images/png/reaper.png";
		}else{
			document.getElementById("read3d").src="./images/png/Ardour-icon.png";
		}
	}
}
let tableBufferIR=[];
function importReverbImpulseResponse(name) {
        // Load impulse response asynchronously
        var request = new XMLHttpRequest();
        var url = "./impulseReponse/"+name+".wav";
        request.open("GET", url, true);
        request.responseType = "arraybuffer";

        request.onload = function () {
          contextAudio.decodeAudioData(
            request.response,
            function (buffer) {
             tableBufferIR[name] = buffer;
            },

            function (buffer) {
            }
          );
        };

        request.send();
}
for(let i=0;i<tableIR.length;i++){
	importReverbImpulseResponse(tableIR[i]);
}
let listObjSelect=16777216;

function listeAudios() {
	var cellStyle="style='width:40%;color:"+popupFontColor+";background-color:"+popupBkgColor+";'";
	var cellStyle2="style='width:60%;color:"+popupFontColor+";background-color:"+popupBkgColor+";'";
	var txt="<table border='1' style='width:100%;color:"+popupFontColor+";' cellpadding='4' cellspacing='0' ><tbody><tr>";
	for(let i=0;i<tableBuffer.length;i++){
		txt=txt+"<td "+cellStyle+">"+tableBuffer[i].name+"</td><td "+cellStyle2+">";
		for(let j=0;j<tableObjet.length;j++){
			if(tableObjet[j].bufferId==i){
				txt=txt+"<span class='liste' style='color:"+popupFontColor+";' onclick='selectListeAudios("+j+")'>"+tableObjet[j].nom+"</span>,";
			}
		}
		txt=txt.substring(0,txt.length-1);
		txt=txt+"</td></tr>\n";
		txt=txt+"<tr>";
	}
	txt=txt+"</tr></tbody></table>";
	document.getElementById("listeAudiosDiv").innerHTML=txt;
	document.getElementById("listeAudios").style.display="block";
}
function nettoyerAudios() {
	// Collecter tous les fichiers audio utilisés par les objets actifs
	var utilises=[];
	for(let i=0;i<tableObjet.length;i++){
		if(tableObjet[i] && tableObjet[i].etat==1 && tableObjet[i].file && tableObjet[i].file!=""){
			if(utilises.indexOf(tableObjet[i].file)===-1){
				utilises.push(tableObjet[i].file);
			}
		}
	}
	window.api.send("toMain","nettoyerAudios;"+utilises.join(','));
}
function listeAnnul() {
	document.getElementById("listeAudios").style.display="none";
	if(listObjSelect<16777216){
		document.getElementById(tableObjet[listObjSelect].id).style.borderLeft=tableObjet[listObjSelect].borderGw+"px "+ tableObjet[listObjSelect].borderGs+" "+tableObjet[listObjSelect].borderGc;
		document.getElementById(tableObjet[listObjSelect].id).style.borderTop=tableObjet[listObjSelect].borderHw+"px "+ tableObjet[listObjSelect].borderHs+" "+tableObjet[listObjSelect].borderHc;
		document.getElementById(tableObjet[listObjSelect].id).style.borderRight=tableObjet[listObjSelect].borderDw+"px "+ tableObjet[listObjSelect].borderDs+" "+tableObjet[listObjSelect].borderDc;
		document.getElementById(tableObjet[listObjSelect].id).style.borderBottom=tableObjet[listObjSelect].borderBw+"px "+ tableObjet[listObjSelect].borderBs+" "+tableObjet[listObjSelect].borderBc;
	}
	listObjSelect=16777216;
}
function selectListeAudios(def) {
	if(listObjSelect<16777216){
		document.getElementById(tableObjet[listObjSelect].id).style.borderLeft=tableObjet[listObjSelect].borderGw+"px "+ tableObjet[listObjSelect].borderGs+" "+tableObjet[listObjSelect].borderGc;
		document.getElementById(tableObjet[listObjSelect].id).style.borderTop=tableObjet[listObjSelect].borderHw+"px "+ tableObjet[listObjSelect].borderHs+" "+tableObjet[listObjSelect].borderHc;
		document.getElementById(tableObjet[listObjSelect].id).style.borderRight=tableObjet[listObjSelect].borderDw+"px "+ tableObjet[listObjSelect].borderDs+" "+tableObjet[listObjSelect].borderDc;
		document.getElementById(tableObjet[listObjSelect].id).style.borderBottom=tableObjet[listObjSelect].borderBw+"px "+ tableObjet[listObjSelect].borderBs+" "+tableObjet[listObjSelect].borderBc;
	}
	document.getElementById(tableObjet[def].id).style.border="4px solid red";
	var bd=Math.floor(tableObjet[def].posX/1270);
	scrollDemo.scrollLeft=bd*1270;
	listObjSelect=def;
}
function configSave(lg) {
var txt=lg+"\n"
+setTimeRegle+"\n"
+setSignRegle+"\n"
+setGrille+"\n"
+spaceSeconde+"\n"
+zoomScale+"\n"
+baseSpaceHeight+"\n"
+baseSpaceWidth+"\n"
+ratioSpaceHeight+"\n"
+listenerForwardX+"\n"
+listenerForwardY+"\n"
+listenerForwardZ+"\n"
+listenerUpX+"\n"
+listenerUpY+"\n"
+listenerUpZ+"\n"
+listenerPositionX+"\n"
+listenerPositionY+"\n"
+listenerPositionZ+"\n"
+pannerPanningModel+"\n"
+pannerDistanceModel+"\n"
+pannerRefDistance+"\n"
+pannerMaxDistance+"\n"
+pannerRolloffFactor+"\n"
+pannerConeInnerAngle+"\n"
+pannerConeOuterAngle+"\n"
+pannerConeOuterGain+"\n"
+pannerOrientationX+"\n"
+pannerOrientationY+"\n"
+pannerOrientationZ+"\n"
+baseFontSize+"\n"
+paletteBkg+"\n"
+fontPalette+"\n"
+fontPaletteSize+"\n"
+separateurPalette+"\n"
+bkgInfo+"\n"
+fontInfoSize+"\n"
+fontInfoColor+"\n"
+regleBackground+"\n"
+regleFontSize+"\n"
+regleFontColor+"\n"
+intervalBackground+"\n"
+intervalFontSize+"\n"
+fontIntervalColor+"\n"
+workSpaceBkg+"\n"
+spaceGrilleOpacity+"\n"
+colorGrille+"\n"
+suiveurBkg+"\n"
+popupTitreBkg+"\n"
+popupHeaderFontSize+"\n"
+popupFontTitreColor+"\n"
+popupFontColor+"\n"
+popupBkgColor+"\n"
+popupFontSize+"\n"
+popupOngletFontColor+"\n"
+popupFontOngletSize+"\n"
+popupOngletBkg+"\n"
+popupOngletActifBkg+"\n"
+windowOuterWidth+"\n"
+windowOuterHeight+"\n"
+path+"\n"
+imgDirectory+"\n"
+audioDirectory+"\n"
+spat3D+"\n"
+spat3DCanaux+"\n"
+editor+"\n"
+paletteDisque+"\n"
+paletteCarre+"\n"
+paletteTriangle+"\n"
+paletteEllipse+"\n"
+paletteRectangle+"\n"
+paletteTrianglelong+"\n"
+paletteRondlong+"\n"
+paletteCarrelong+"\n"
+paletteCrescendo+"\n"
+paletteLigne+"\n"
+paletteGlissando+"\n"
+paletteBlock+"\n"
+paletteDecresc+"\n"
+paletteDecrescb+"\n"
+paletteCresc+"\n"
+paletteCrescb+"\n"
+paletteAgregat+"\n"
+paletteArpege+"\n"
+paletteMultilignes+"\n"
+paletteNuage+"\n"
+paletteTexture+"\n"
+paletteImage+"\n"
+paletteSymb+"\n"
+paletteFleche+"\n"
+paletteMarque1+"\n"
+paletteMarque2+"\n"
+paletteLecteur+"\n"
+regleSvgFontSize+"\n"
+regleSvgFontColor+"\n"
+vueSvgGrille+"\n"
+vueSvgGrilleColor+"\n"
+vueSvgGrilleOpacity+"\n"
+vueSvgBackground+"\n"
+vueSvgFontSize+"\n"
+vueSvgFontColor+"\n"
+vueSvgRegle+"\n"
+vueSvgMesure+"\n"
+svgSeconde+"\n"
+setTimeRegleSvg+"\n"
+setSignRegleSvg+"\n"
+winWidth+"\n"
+winHeight+"\n"
+daw+"\n"
+cmdDaw+"\n"
+pdfPage+"\n"
+pdfScale+"\n"
+pdfMgTop+"\n"
+pdfMgBot+"\n"
+pdfMgLeft+"\n"
+pdfMgRight+"\n"
+pdfBkg+"\n";
window.api.send("toMain", 'saveConfig;'+btoa(txt));
}
function defTheme() {
var txt=baseFontSize+";"+paletteBkg+";"+fontPalette+";"+fontPaletteSize+";"+separateurPalette+";"+bkgBarreMenu+";"+interfaceMenuOuter+";"+interfaceMenuOver+";"+menuFontColor+";";
txt=txt+fontSizeMenu+";"+bkgInfo+";"+fontInfoSize+";"+fontInfoColor+";"+regleBackground+";"+regleFontSize+";"+regleFontColor+";"+intervalBackground+";"+intervalFontSize+";"+fontIntervalColor+";";
txt=txt+workSpaceBkg+";"+spaceGrilleOpacity+";"+colorGrille+";"+suiveurBkg+";"+popupTitreBkg+";"+popupHeaderFontSize+";"+popupFontTitreColor+";"+popupFontColor+";"+popupBkgColor+";";
txt=txt+popupFontSize+";"+popupOngletFontColor+";"+popupFontOngletSize+";"+popupOngletBkg+";"+popupOngletActifBkg+";";
txt=txt+paletteDisque+";"+paletteCarre+";"+paletteTriangle+";"+paletteEllipse+";"+paletteRectangle+";"+paletteTrianglelong+";"+paletteRondlong+";"+paletteCarrelong+";"+paletteCrescendo+";";
txt=txt+paletteLigne+";"+paletteGlissando+";"+paletteBlock+";"+paletteDecresc+";"+paletteDecrescb+";"+paletteCresc+";"+paletteCrescb+";"+paletteAgregat+";"+paletteArpege+";"+paletteMultilignes;
txt=txt+";"+paletteNuage+";"+paletteTexture+";"+paletteImage+";"+paletteSymb+";"+paletteFleche+";"+paletteMarque1+";"+paletteMarque2+";"+paletteLecteur;

window.api.send("toMain", 'saveTheme;'+btoa(txt));
}
function selectTheme(txt) {

   // Load lang
   var xhttp = new XMLHttpRequest();
	xhttp.onreadystatechange = function() {
		if (this.readyState == 4 && this.status == 200) {
			var fichier=xhttp.responseText;
			loadTheme(fichier);
		}
	};
	xhttp.open("GET", txt, true);
	xhttp.send();

}
function loadTheme(file) {
var theme=file.split(";");

baseFontSize=theme[0];
paletteBkg=theme[1];
fontPalette=theme[2];
fontPaletteSize=theme[3];
separateurPalette=theme[4];
bkgBarreMenu=theme[5];
interfaceMenuOuter=theme[6];
interfaceMenuOver=theme[7];
menuFontColor=theme[8];
fontSizeMenu=theme[9];
bkgInfo=theme[10];
fontInfoSize=theme[11];
fontInfoColor=theme[12];
regleBackground=theme[13];
regleFontSize=theme[14];
regleFontColor=theme[15];
intervalBackground=theme[16];
intervalFontSize=theme[17];
fontIntervalColor=theme[18];
workSpaceBkg=theme[19];
spaceGrilleOpacity=theme[20];
colorGrille=theme[21];
suiveurBkg=theme[22];
popupTitreBkg=theme[23];
popupHeaderFontSize=theme[24];
popupFontTitreColor=theme[25];
popupFontColor=theme[26];
popupBkgColor=theme[27];
popupFontSize=theme[28];
popupOngletFontColor=theme[29];
popupFontOngletSize=theme[30];
popupOngletBkg=theme[31];
popupOngletActifBkg=theme[32];

if (theme[33]) paletteDisque=theme[33];
if (theme[34]) paletteCarre=theme[34];
if (theme[35]) paletteTriangle=theme[35];
if (theme[36]) paletteEllipse=theme[36];
if (theme[37]) paletteRectangle=theme[37];
if (theme[38]) paletteTrianglelong=theme[38];
if (theme[39]) paletteRondlong=theme[39];
if (theme[40]) paletteCarrelong=theme[40];
if (theme[41]) paletteCrescendo=theme[41];
if (theme[42]) paletteLigne=theme[42];
if (theme[43]) paletteGlissando=theme[43];
if (theme[44]) paletteBlock=theme[44];
if (theme[45]) paletteDecresc=theme[45];
if (theme[46]) paletteDecrescb=theme[46];
if (theme[47]) paletteCresc=theme[47];
if (theme[48]) paletteCrescb=theme[48];
if (theme[49]) paletteNuage=theme[49];
if (theme[50]) paletteImage=theme[50];
if (theme[51]) paletteSymb=theme[51];
if (theme[52]) paletteFleche=theme[52];
if (theme[53]) paletteMarque1=theme[53];
if (theme[54]) paletteMarque2=theme[54];
if (theme[55]) paletteLecteur=theme[55];

defInterface();
configPalette();
symbCreate();
}