ol.proj.proj4.register(proj4);
//ol.proj.get("EPSG:32631").setExtent([454163.084471, 716060.597927, 457424.365616, 718527.963375]);
var wms_layers = [];


        var lyr_OpenStreetMap_0 = new ol.layer.Tile({
            'title': 'OpenStreetMap',
            'opacity': 1.000000,
            
            
            source: new ol.source.XYZ({
            attributions: ' ',
                url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
            })
        });
var format_5ePorto_1 = new ol.format.GeoJSON();
var features_5ePorto_1 = format_5ePorto_1.readFeatures(json_5ePorto_1, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_5ePorto_1 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_5ePorto_1.addFeatures(features_5ePorto_1);
var lyr_5ePorto_1 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_5ePorto_1, 
                style: style_5ePorto_1,
                popuplayertitle: '5ePorto',
                interactive: true,
                title: '<img src="styles/legend/5ePorto_1.png" /> 5ePorto'
            });
var format_PLAN_EAU_2 = new ol.format.GeoJSON();
var features_PLAN_EAU_2 = format_PLAN_EAU_2.readFeatures(json_PLAN_EAU_2, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_PLAN_EAU_2 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_PLAN_EAU_2.addFeatures(features_PLAN_EAU_2);
var lyr_PLAN_EAU_2 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_PLAN_EAU_2, 
                style: style_PLAN_EAU_2,
                popuplayertitle: 'PLAN_EAU',
                interactive: true,
                title: '<img src="styles/legend/PLAN_EAU_2.png" /> PLAN_EAU'
            });
var format_Zone_inondable_3 = new ol.format.GeoJSON();
var features_Zone_inondable_3 = format_Zone_inondable_3.readFeatures(json_Zone_inondable_3, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Zone_inondable_3 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Zone_inondable_3.addFeatures(features_Zone_inondable_3);
var lyr_Zone_inondable_3 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Zone_inondable_3, 
                style: style_Zone_inondable_3,
                popuplayertitle: 'Zone_inondable',
                interactive: true,
                title: '<img src="styles/legend/Zone_inondable_3.png" /> Zone_inondable'
            });
var format_Route_Porto_4 = new ol.format.GeoJSON();
var features_Route_Porto_4 = format_Route_Porto_4.readFeatures(json_Route_Porto_4, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Route_Porto_4 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Route_Porto_4.addFeatures(features_Route_Porto_4);
var lyr_Route_Porto_4 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Route_Porto_4, 
                style: style_Route_Porto_4,
                popuplayertitle: 'Route_Porto',
                interactive: true,
                title: '<img src="styles/legend/Route_Porto_4.png" /> Route_Porto'
            });
var format_Parcelles_5 = new ol.format.GeoJSON();
var features_Parcelles_5 = format_Parcelles_5.readFeatures(json_Parcelles_5, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Parcelles_5 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Parcelles_5.addFeatures(features_Parcelles_5);
var lyr_Parcelles_5 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Parcelles_5, 
                style: style_Parcelles_5,
                popuplayertitle: 'Parcelles',
                interactive: true,
                title: '<img src="styles/legend/Parcelles_5.png" /> Parcelles'
            });
var format_Equipement_6 = new ol.format.GeoJSON();
var features_Equipement_6 = format_Equipement_6.readFeatures(json_Equipement_6, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Equipement_6 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Equipement_6.addFeatures(features_Equipement_6);
var lyr_Equipement_6 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Equipement_6, 
                style: style_Equipement_6,
                popuplayertitle: 'Equipement',
                interactive: true,
    title: 'Equipement<br />\
    <img src="styles/legend/Equipement_6_0.png" /> ARRONDISSEMENT<br />\
    <img src="styles/legend/Equipement_6_1.png" /> EQUIPEMENT_SPORTIF<br />\
    <img src="styles/legend/Equipement_6_2.png" /> GENDARMERIE<br />\
    <img src="styles/legend/Equipement_6_3.png" /> MARCHE<br />\
    <img src="styles/legend/Equipement_6_4.png" /> STATION_ESSENCE<br />' });
var format_Restaurant_7 = new ol.format.GeoJSON();
var features_Restaurant_7 = format_Restaurant_7.readFeatures(json_Restaurant_7, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Restaurant_7 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Restaurant_7.addFeatures(features_Restaurant_7);
var lyr_Restaurant_7 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Restaurant_7, 
                style: style_Restaurant_7,
                popuplayertitle: 'Restaurant',
                interactive: true,
                title: '<img src="styles/legend/Restaurant_7.png" /> Restaurant'
            });
var format_Ecole_8 = new ol.format.GeoJSON();
var features_Ecole_8 = format_Ecole_8.readFeatures(json_Ecole_8, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Ecole_8 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Ecole_8.addFeatures(features_Ecole_8);
var lyr_Ecole_8 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Ecole_8, 
                style: style_Ecole_8,
                popuplayertitle: 'Ecole',
                interactive: true,
                title: '<img src="styles/legend/Ecole_8.png" /> Ecole'
            });
var format_Infrastructure_sant_9 = new ol.format.GeoJSON();
var features_Infrastructure_sant_9 = format_Infrastructure_sant_9.readFeatures(json_Infrastructure_sant_9, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Infrastructure_sant_9 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Infrastructure_sant_9.addFeatures(features_Infrastructure_sant_9);
var lyr_Infrastructure_sant_9 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Infrastructure_sant_9, 
                style: style_Infrastructure_sant_9,
                popuplayertitle: 'Infrastructure_santé',
                interactive: true,
                title: '<img src="styles/legend/Infrastructure_sant_9.png" /> Infrastructure_santé'
            });
var format_Reseau_telecommunication_10 = new ol.format.GeoJSON();
var features_Reseau_telecommunication_10 = format_Reseau_telecommunication_10.readFeatures(json_Reseau_telecommunication_10, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Reseau_telecommunication_10 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Reseau_telecommunication_10.addFeatures(features_Reseau_telecommunication_10);
var lyr_Reseau_telecommunication_10 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Reseau_telecommunication_10, 
                style: style_Reseau_telecommunication_10,
                popuplayertitle: 'Reseau_telecommunication',
                interactive: true,
    title: 'Reseau_telecommunication<br />\
    <img src="styles/legend/Reseau_telecommunication_10_0.png" /> ANTENNE<br />' });
var format_Reseau_electrique_11 = new ol.format.GeoJSON();
var features_Reseau_electrique_11 = format_Reseau_electrique_11.readFeatures(json_Reseau_electrique_11, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Reseau_electrique_11 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Reseau_electrique_11.addFeatures(features_Reseau_electrique_11);
var lyr_Reseau_electrique_11 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Reseau_electrique_11, 
                style: style_Reseau_electrique_11,
                popuplayertitle: 'Reseau_electrique',
                interactive: true,
    title: 'Reseau_electrique<br />\
    <img src="styles/legend/Reseau_electrique_11_0.png" /> PYLONE<br />' });

lyr_OpenStreetMap_0.setVisible(true);lyr_5ePorto_1.setVisible(true);lyr_PLAN_EAU_2.setVisible(true);lyr_Zone_inondable_3.setVisible(true);lyr_Route_Porto_4.setVisible(true);lyr_Parcelles_5.setVisible(true);lyr_Equipement_6.setVisible(true);lyr_Restaurant_7.setVisible(true);lyr_Ecole_8.setVisible(true);lyr_Infrastructure_sant_9.setVisible(true);lyr_Reseau_telecommunication_10.setVisible(true);lyr_Reseau_electrique_11.setVisible(true);
var layersList = [lyr_OpenStreetMap_0,lyr_5ePorto_1,lyr_PLAN_EAU_2,lyr_Zone_inondable_3,lyr_Route_Porto_4,lyr_Parcelles_5,lyr_Equipement_6,lyr_Restaurant_7,lyr_Ecole_8,lyr_Infrastructure_sant_9,lyr_Reseau_telecommunication_10,lyr_Reseau_electrique_11];
lyr_5ePorto_1.set('fieldAliases', {'OBJECTID_1': 'OBJECTID_1', 'ARROND_L': 'ARROND_L', 'ARROND_C': 'ARROND_C', 'ARROND_L_A': 'ARROND_L_A', 'DENSITE': 'DENSITE', 'Z_PROJET_C': 'Z_PROJET_C', 'pop': 'pop', 'km': 'km', 'Shape_Leng': 'Shape_Leng', 'Shape_Area': 'Shape_Area', });
lyr_PLAN_EAU_2.set('fieldAliases', {'name': 'name', 'type': 'type', 'natural': 'natural', 'NAME1_': 'NAME1_', });
lyr_Zone_inondable_3.set('fieldAliases', {'Source': 'Source', 'SHAPE_Leng': 'SHAPE_Leng', 'SHAPE_Area': 'SHAPE_Area', });
lyr_Route_Porto_4.set('fieldAliases', {'Type': 'Type', 'Cl_Admin': 'Cl_Admin', 'Revetement': 'Revetement', 'Franchisst': 'Franchisst', 'Ech_Carto': 'Ech_Carto', 'Source': 'Source', 'SHAPE_Leng': 'SHAPE_Leng', });
lyr_Parcelles_5.set('fieldAliases', {'ID': 'ID', 'Proprio': 'Proprio', 'Superficie': 'Superficie', 'Num_P': 'Num_P', });
lyr_Equipement_6.set('fieldAliases', {'Type': 'Type', 'Source': 'Source', 'Nom_EQ': 'Nom_EQ', 'Remarque': 'Remarque', });
lyr_Restaurant_7.set('fieldAliases', {'full_id': 'full_id', 'osm_id': 'osm_id', 'amenity': 'amenity', 'phone': 'phone', 'name': 'name', });
lyr_Ecole_8.set('fieldAliases', {'Type': 'Type', 'Nature': 'Nature', 'Source': 'Source', 'Nom_ENS': 'Nom_ENS', 'Remarque': 'Remarque', });
lyr_Infrastructure_sant_9.set('fieldAliases', {'Type': 'Type', 'Nature': 'Nature', 'Source': 'Source', 'Nom_SAN': 'Nom_SAN', 'Remarque': 'Remarque', });
lyr_Reseau_telecommunication_10.set('fieldAliases', {'Type': 'Type', 'Source': 'Source', });
lyr_Reseau_electrique_11.set('fieldAliases', {'Type': 'Type', 'Source': 'Source', 'Remarque': 'Remarque', });
lyr_5ePorto_1.set('fieldImages', {'OBJECTID_1': 'TextEdit', 'ARROND_L': 'TextEdit', 'ARROND_C': 'TextEdit', 'ARROND_L_A': 'TextEdit', 'DENSITE': 'TextEdit', 'Z_PROJET_C': 'TextEdit', 'pop': 'TextEdit', 'km': 'TextEdit', 'Shape_Leng': 'TextEdit', 'Shape_Area': 'TextEdit', });
lyr_PLAN_EAU_2.set('fieldImages', {'name': 'TextEdit', 'type': 'TextEdit', 'natural': 'TextEdit', 'NAME1_': 'TextEdit', });
lyr_Zone_inondable_3.set('fieldImages', {'Source': 'TextEdit', 'SHAPE_Leng': 'TextEdit', 'SHAPE_Area': 'TextEdit', });
lyr_Route_Porto_4.set('fieldImages', {'Type': 'TextEdit', 'Cl_Admin': 'TextEdit', 'Revetement': 'TextEdit', 'Franchisst': 'TextEdit', 'Ech_Carto': 'TextEdit', 'Source': 'TextEdit', 'SHAPE_Leng': 'TextEdit', });
lyr_Parcelles_5.set('fieldImages', {'ID': '', 'Proprio': '', 'Superficie': '', 'Num_P': '', });
lyr_Equipement_6.set('fieldImages', {'Type': 'TextEdit', 'Source': 'TextEdit', 'Nom_EQ': 'TextEdit', 'Remarque': 'TextEdit', });
lyr_Restaurant_7.set('fieldImages', {'full_id': 'TextEdit', 'osm_id': 'TextEdit', 'amenity': 'TextEdit', 'phone': 'TextEdit', 'name': 'TextEdit', });
lyr_Ecole_8.set('fieldImages', {'Type': 'TextEdit', 'Nature': 'TextEdit', 'Source': 'TextEdit', 'Nom_ENS': 'TextEdit', 'Remarque': 'TextEdit', });
lyr_Infrastructure_sant_9.set('fieldImages', {'Type': 'TextEdit', 'Nature': 'TextEdit', 'Source': 'TextEdit', 'Nom_SAN': 'TextEdit', 'Remarque': 'TextEdit', });
lyr_Reseau_telecommunication_10.set('fieldImages', {'Type': 'TextEdit', 'Source': 'TextEdit', });
lyr_Reseau_electrique_11.set('fieldImages', {'Type': 'TextEdit', 'Source': 'TextEdit', 'Remarque': 'TextEdit', });
lyr_5ePorto_1.set('fieldLabels', {'OBJECTID_1': 'no label', 'ARROND_L': 'no label', 'ARROND_C': 'no label', 'ARROND_L_A': 'no label', 'DENSITE': 'no label', 'Z_PROJET_C': 'no label', 'pop': 'no label', 'km': 'no label', 'Shape_Leng': 'no label', 'Shape_Area': 'no label', });
lyr_PLAN_EAU_2.set('fieldLabels', {'name': 'header label - always visible', 'type': 'no label', 'natural': 'no label', 'NAME1_': 'no label', });
lyr_Zone_inondable_3.set('fieldLabels', {'Source': 'no label', 'SHAPE_Leng': 'no label', 'SHAPE_Area': 'no label', });
lyr_Route_Porto_4.set('fieldLabels', {'Type': 'header label - always visible', 'Cl_Admin': 'no label', 'Revetement': 'no label', 'Franchisst': 'no label', 'Ech_Carto': 'no label', 'Source': 'no label', 'SHAPE_Leng': 'no label', });
lyr_Parcelles_5.set('fieldLabels', {'ID': 'header label - always visible', 'Proprio': 'header label - always visible', 'Superficie': 'header label - always visible', 'Num_P': 'header label - always visible', });
lyr_Equipement_6.set('fieldLabels', {'Type': 'header label - always visible', 'Source': 'no label', 'Nom_EQ': 'header label - always visible', 'Remarque': 'no label', });
lyr_Restaurant_7.set('fieldLabels', {'full_id': 'no label', 'osm_id': 'no label', 'amenity': 'no label', 'phone': 'no label', 'name': 'header label - always visible', });
lyr_Ecole_8.set('fieldLabels', {'Type': 'header label - visible with data', 'Nature': 'header label - always visible', 'Source': 'no label', 'Nom_ENS': 'header label - always visible', 'Remarque': 'no label', });
lyr_Infrastructure_sant_9.set('fieldLabels', {'Type': 'header label - always visible', 'Nature': 'header label - always visible', 'Source': 'no label', 'Nom_SAN': 'header label - always visible', 'Remarque': 'no label', });
lyr_Reseau_telecommunication_10.set('fieldLabels', {'Type': 'header label - always visible', 'Source': 'no label', });
lyr_Reseau_electrique_11.set('fieldLabels', {'Type': 'header label - always visible', 'Source': 'no label', 'Remarque': 'no label', });
lyr_Reseau_electrique_11.on('precompose', function(evt) {
    evt.context.globalCompositeOperation = 'normal';
});