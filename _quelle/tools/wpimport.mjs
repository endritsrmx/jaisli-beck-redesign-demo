// Erzeugt doku/import-inhalte.php (WP-CLI) aus derselben Datenquelle wie die Demo.
import fs from 'fs';
import { produkte, kategorien, filialen, hinweise } from '../src/data.mjs';
const srcImg = {
 '1961-brot':'2021/03/DSCF0048-jubibrot-1.jpg','pfoenderli-halbweiss':'2020/10/Pfoenderli-HW.jpg','pfoenderli-ruch':'2020/10/Pfoenderli-Ruch.jpg','urdinkel-choerndlibrot':'2020/05/UrDinkel-Choerndli.jpg','st-galler-halbweiss':'2020/10/St.GALLER-HW.jpg','st-galler-ruch':'2020/10/St.GALLER-RUCH.jpg','frischmilchbutterzopf':'2020/10/Frischmilchzopf.jpg','frischmilchtraum':'2020/05/FM-Traum.jpg','frischmilchbrot':'2020/05/Frischmilchbrot.jpg','jaisli-hus-brot':'2020/01/Jaisli-Brot.jpg','speckzoepfe':'2020/01/Speckzopf-mit-Brett.jpg','landanzeigerbrot':'2020/01/Landanzeigerbrot.jpg','reback-brot':'2019/12/ReBACk-Brot-HP.jpg','jaisli-sauer':'2019/12/Jaisli-Sauer.jpg','schnitzelbrot':'2020/10/Schnitzelbrot.jpg','waehen':'2020/05/Wähe_2_gross.jpg','jaisli-burger':'2020/10/Jaisli-Burger_Ohne-Text.png','chaeswoerschtli-hotdog':'2020/10/Chaeswuerstli-Hot-Dog.jpg','pizzaschnitte':'2020/05/Pizzaschnitte.jpg','chaesschnitte':'2020/05/Chaesschnitte-2020-Kopie.jpg','thonmousse-sandwich':'2020/05/Laugenfisch.jpg','doppelbroetli-sandwich':'2020/05/Doppelbrötli_II.jpg','panini':'2020/05/Panini-II.jpg','magenbrot':'2020/05/Magenbrot-Saeckli-Kopie.jpg','quarkini':'2020/10/Quarkini.jpg','halbmoend':'2020/10/Halbmoeoendli-Kopie.jpg','aprikosen-jalousien':'2020/05/Jaluise.jpg','mandelgipfel':'2020/10/Mandoli-Gipfel.jpg','nussgipfel':'2020/05/Gipfel-mit-nuessli.jpg','apfelstrudel':'2020/05/Apfelstrudel.jpg','herznascherli':'2020/05/Herznascherli.jpg','diverse-berliner':'2020/05/Berliner_Brett_schräg.jpg',
 'team-ueber-uns':'2019/12/74527203_1800327793445495_7935861134958002176_o.jpg'};
const php = (v) => "'" + String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const arr = (o) => 'array(' + Object.entries(o).map(([k, v]) => `${php(k)} => ${Array.isArray(v) ? 'array(' + v.map(php).join(', ') + ')' : typeof v === 'boolean' ? (v ? 'true' : 'false') : typeof v === 'number' ? v : php(v)}`).join(', ') + ')';
const out = `<?php
/**
 * Jaisli-Beck – Inhalte in die neue WordPress-Installation übernehmen.
 * Aufruf (auf dem Server, im WordPress-Verzeichnis):
 *
 *   wp eval-file wp-content/themes/jaisli-beck-child/doku/import-inhalte.php
 *
 * Voraussetzungen: Child-Theme «Jaisli Beck» aktiv, Elementor aktiv, die alte Website noch erreichbar
 * (für die Produktfotos aus /wp-content/uploads/). Das Skript kann mehrfach laufen: Vorhandenes wird
 * erkannt (gleicher Slug) und nicht doppelt angelegt.
 *
 * Quelle der Texte: jaisli-beck.ch, Stand 30.11.2026, lektoriert (Tippfehler und Word-Altlasten entfernt).
 */
if ( ! defined( 'WP_CLI' ) ) { exit( "Nur mit WP-CLI ausführen.\\n" ); }
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

$ALT = 'https://www.jaisli-beck.ch/wp-content/uploads/';

function jb_bild( $url, $titel ) {
	$vorhanden = get_posts( array( 'post_type' => 'attachment', 'meta_key' => '_jb_quelle', 'meta_value' => $url, 'numberposts' => 1 ) );
	if ( $vorhanden ) { return $vorhanden[0]->ID; }
	$id = media_sideload_image( $url, 0, $titel, 'id' );
	if ( is_wp_error( $id ) ) { WP_CLI::warning( "Bild nicht geladen: $url – " . $id->get_error_message() ); return 0; }
	update_post_meta( $id, '_jb_quelle', $url );
	update_post_meta( $id, '_wp_attachment_image_alt', $titel );
	return $id;
}
function jb_upsert( $type, $slug, $data ) {
	$p = get_page_by_path( $slug, OBJECT, $type );
	$data = array_merge( array( 'post_type' => $type, 'post_name' => $slug, 'post_status' => 'publish' ), $data );
	if ( $p ) { $data['ID'] = $p->ID; return wp_update_post( $data ); }
	return wp_insert_post( $data );
}

// 1 · Grundeinstellungen
update_option( 'timezone_string', 'Europe/Zurich' );
update_option( 'gmt_offset', '' );
update_option( 'date_format', 'j. F Y' );
update_option( 'time_format', 'H:i' );
update_option( 'start_of_week', 1 );
update_option( 'WPLANG', 'de_CH' );
update_option( 'blogname', 'Jaisli-Beck' );
update_option( 'blogdescription', 'Bäcker mit Herz – seit 1961' );
update_option( 'default_comment_status', 'closed' );
update_option( 'permalink_structure', '/%postname%/' );
WP_CLI::success( 'Zeitzone Europe/Zurich, Permalinks, Kommentare aus.' );

// 2 · Filialen
${filialen.map((f, i) => `$id = jb_upsert( 'jb_filiale', ${php(f.id)}, array( 'post_title' => ${php(f.name)}, 'menu_order' => ${i + 1} ) );
foreach ( ${arr({ jb_strasse: f.street, jb_plz: f.zip, jb_ort: f.city, jb_kurz: f.kurz, jb_telefon: f.phone, jb_fax: f.fax || '', jb_mofr_von: f.hours.mofr[0], jb_mofr_bis: f.hours.mofr[1], jb_sa_von: f.hours.sa[0], jb_sa_bis: f.hours.sa[1], jb_lat: f.lat, jb_lng: f.lng, jb_bestellbar: f.order })} as $k => $v ) { update_post_meta( $id, $k, $v ); }`).join('\n')}
delete_transient( 'jb_filialen' );
WP_CLI::success( 'Filialen: ${filialen.length}' );

// 3 · Hinweise
${hinweise.map((h) => `jb_upsert( 'jb_hinweis', ${php(h.id)}, array( 'post_title' => ${php(h.titel)}, 'post_content' => ${php(h.text)} ) );
update_post_meta( get_page_by_path( ${php(h.id)}, OBJECT, 'jb_hinweis' )->ID, 'jb_link', home_url( ${php('/' + h.link.href)} ) );`).join('\n')}

// 4 · Kategorien und Produkte
${kategorien.map((k, i) => `if ( ! term_exists( ${php(k.id === 'suesses' ? 'suesses' : k.id)}, 'jb_kategorie' ) ) { wp_insert_term( ${php(k.name)}, 'jb_kategorie', array( 'slug' => ${php(k.id)}, 'description' => ${php(k.intro)} ) ); }`).join('\n')}
$produkte = array(
${produkte.map((p, i) => `	array( 'slug' => ${php(p.slug)}, 'titel' => ${php(p.name)}, 'kat' => ${php(p.kat)}, 'ruhe' => ${php(p.teigruhe || '')}, 'bild' => ${php(srcImg[p.bild])}, 'text' => ${php(p.text.map((t) => '<p>' + t + '</p>').join('\n'))}, 'auszug' => ${php(p.text[0].replace(/\[\[.*?\]\]/g, '').slice(0, 160))}, 'ordnung' => ${i} ),`).join('\n')}
);
foreach ( $produkte as $p ) {
	$id = jb_upsert( 'jb_produkt', $p['slug'], array( 'post_title' => $p['titel'], 'post_content' => $p['text'], 'post_excerpt' => $p['auszug'], 'menu_order' => $p['ordnung'] ) );
	wp_set_object_terms( $id, $p['kat'], 'jb_kategorie' );
	update_post_meta( $id, 'jb_teigruhe', $p['ruhe'] );
	if ( ! has_post_thumbnail( $id ) ) {
		$bild = jb_bild( $ALT . $p['bild'], $p['titel'] );
		if ( $bild ) { set_post_thumbnail( $id, $bild ); }
	}
	WP_CLI::log( '  Produkt: ' . $p['titel'] );
}
WP_CLI::success( 'Produkte: ' . count( $produkte ) );

// 5 · Bilder für die Elementor-Vorlagen (Pfad /wp-content/uploads/jaisli/…)
$ziel = wp_upload_dir()['basedir'] . '/jaisli';
wp_mkdir_p( $ziel );
foreach ( array( '1961-brot' => '${srcImg['1961-brot']}', 'jaisli-sauer' => '${srcImg['jaisli-sauer']}', 'doppelbroetli-sandwich' => '${srcImg['doppelbroetli-sandwich']}', 'diverse-berliner' => '${srcImg['diverse-berliner']}', 'speckzoepfe' => '${srcImg['speckzoepfe']}', 'team-ueber-uns' => '${srcImg['team-ueber-uns']}' ) as $name => $pfad ) {
	$tmp = download_url( $ALT . $pfad );
	if ( is_wp_error( $tmp ) ) { WP_CLI::warning( "Bild $name: " . $tmp->get_error_message() ); continue; }
	$ed = wp_get_image_editor( $tmp );
	if ( ! is_wp_error( $ed ) ) { $ed->resize( 1600, 1600 ); $ed->set_quality( 78 ); $ed->save( "$ziel/$name.jpg", 'image/jpeg' ); $ed->save( "$ziel/$name.webp", 'image/webp' ); }
	@unlink( $tmp );
}
$pdf = download_url( $ALT . '2025/02/Apero-und-Znueni-Sortiment-Jaisli-Beck-AG-02-bearb.pdf' );
if ( ! is_wp_error( $pdf ) ) { copy( $pdf, "$ziel/apero-und-znueni-sortiment.pdf" ); @unlink( $pdf ); }
WP_CLI::success( 'Vorlagenbilder und Apéro-PDF in /uploads/jaisli/.' );

// 6 · Seiten mit Elementor-Inhalt aus den Vorlagen
$vorlagen = get_stylesheet_directory() . '/elementor/vorlagen/';
$seiten = array(
	'startseite' => array( 'Startseite', 'seite-startseite.json' ),
	'filialen' => array( 'Filialen & Öffnungszeiten', 'seite-filialen.json' ),
	'bestellen' => array( 'Vorbestellen & abholen', 'seite-bestellen.json' ),
	'geschaeftskunden' => array( 'Geschäftskunden & Apéro', 'seite-geschaeftskunden.json' ),
	'kundenkarte' => array( 'Kundenkarte & Memberclub', 'seite-kundenkarte.json' ),
	'ueber-uns' => array( 'Über uns', 'seite-ueber-uns.json' ),
	'kontakt' => array( 'Kontakt & offene Stellen', 'seite-kontakt.json' ),
	'impressum' => array( 'Impressum', 'seite-impressum.json' ),
	'datenschutz' => array( 'Datenschutzerklärung', 'seite-datenschutz.json' ),
);
$ids = array();
foreach ( $seiten as $slug => $s ) {
	$json = json_decode( file_get_contents( $vorlagen . $s[1] ), true );
	$id = jb_upsert( 'page', $slug, array( 'post_title' => $s[0], 'post_content' => '' ) );
	update_post_meta( $id, '_elementor_edit_mode', 'builder' );
	update_post_meta( $id, '_elementor_template_type', 'wp-page' );
	update_post_meta( $id, '_wp_page_template', 'elementor_header_footer' );
	update_post_meta( $id, '_elementor_data', wp_slash( wp_json_encode( $json['content'] ) ) );
	update_post_meta( $id, '_elementor_page_settings', array( 'hide_title' => 'yes' ) );
	$ids[ $slug ] = $id;
}
update_option( 'show_on_front', 'page' );
update_option( 'page_on_front', $ids['startseite'] );
update_option( 'wp_page_for_privacy_policy', $ids['datenschutz'] );
if ( class_exists( '\\\\Elementor\\\\Plugin' ) ) { \\Elementor\\Plugin::$instance->files_manager->clear_cache(); }
WP_CLI::success( 'Seiten angelegt: ' . implode( ', ', array_keys( $ids ) ) );

// 7 · Menüs
foreach ( array( 'hauptmenue' => array( 'Hauptnavigation', array( 'Sortiment' => '/sortiment/', 'Geschäftskunden' => 'geschaeftskunden', 'Über uns' => 'ueber-uns', 'Kundenkarte' => 'kundenkarte', 'Kontakt' => 'kontakt' ) ),
                'fussmenue' => array( 'Rechtliches', array( 'Impressum' => 'impressum', 'Datenschutz' => 'datenschutz' ) ) ) as $ort => $m ) {
	$menu = wp_get_nav_menu_object( $m[0] );
	$mid  = $menu ? $menu->term_id : wp_create_nav_menu( $m[0] );
	if ( ! $menu ) {
		foreach ( $m[1] as $titel => $ziel ) {
			if ( str_starts_with( $ziel, '/' ) ) { wp_update_nav_menu_item( $mid, 0, array( 'menu-item-title' => $titel, 'menu-item-url' => home_url( $ziel ), 'menu-item-status' => 'publish', 'menu-item-type' => 'custom' ) ); }
			else { wp_update_nav_menu_item( $mid, 0, array( 'menu-item-title' => $titel, 'menu-item-object-id' => $ids[ $ziel ], 'menu-item-object' => 'page', 'menu-item-type' => 'post_type', 'menu-item-status' => 'publish' ) ); }
		}
	}
	$orte = get_theme_mod( 'nav_menu_locations', array() ); $orte[ $ort ] = $mid; set_theme_mod( 'nav_menu_locations', $orte );
}
flush_rewrite_rules();
WP_CLI::success( 'Fertig. Bitte Elementor → Werkzeuge → «CSS neu generieren» ausführen und die Seiten prüfen.' );
`;
fs.mkdirSync('/home/claude/wp/jaisli-beck-child/doku', { recursive: true });
fs.writeFileSync('/home/claude/wp/jaisli-beck-child/doku/import-inhalte.php', out);
console.log(out.length);
