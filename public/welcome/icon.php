<?php
// Icône d'un raccourci du nouvel onglet (/welcome). Le navigateur ne peut pas lire la page d'un
// autre site : ce script le fait à sa place. Il lit la page du raccourci et son manifeste, puis,
// s'il n'y trouve pas d'icône, la page d'accueil du site et son manifeste. Il renvoie en JSON
// l'adresse de la plus grande icône déclarée, sans l'image.
//
//   GET icon.php?url=https://www.google.fr/maps
//   200 {"icon": "https://…"}   ou {"icon": ""} si aucune icône en HTTPS n'est déclarée
//   400 adresse refusée, 502 site injoignable : le navigateur garde alors /favicon.ico
//
// Les paramètres et l'ancre de l'adresse sont ignorés. Pour ne pas servir de relais vers le réseau
// de l'hébergeur, seuls les noms de domaine publics sont lus, sur les ports 80 et 443, redirections
// comprises, avec un délai et une taille limités.

declare(strict_types=1);

const DELAI = 5;                // secondes par requête
const TAILLE_MAX = 1048576;     // octets lus d'une page ou d'un manifeste
const REDIRECTIONS_MAX = 3;
const AGENT = 'Mozilla/5.0 (compatible; brialon-welcome/1.0; +https://brialon.com/welcome)';

// Taille supposée d'une icône qui ne la donne pas : image vectorielle, icône Apple, autre image
const TAILLE_VECTORIELLE = 1000;
const TAILLE_APPLE = 180;
const TAILLE_INCONNUE = 16;

// Réponse JSON, gardée un jour par le navigateur quand elle est définitive
function repondre(int $code, string $icone = ''): never {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  header('X-Content-Type-Options: nosniff');
  header($code === 200 ? 'Cache-Control: public, max-age=86400' : 'Cache-Control: no-store');
  echo json_encode(['icon' => $icone], JSON_UNESCAPED_SLASHES);
  exit;
}

// Adresse IPv4 publique d'une adresse http(s) à lire, null si elle est refusée : nom de domaine
// obligatoire (pas d'adresse IP), port par défaut, et aucune adresse privée ou réservée
function ip_publique(string $adresse): ?string {
  $morceaux = parse_url($adresse);
  $schema = strtolower($morceaux['scheme'] ?? '');
  $hote = strtolower($morceaux['host'] ?? '');
  if (!in_array($schema, ['http', 'https'], true) || isset($morceaux['user']) || isset($morceaux['pass'])) return null;
  if (isset($morceaux['port']) && $morceaux['port'] !== ($schema === 'https' ? 443 : 80)) return null;
  if (!preg_match('/^(?=.*[a-z])[a-z0-9.-]+\.[a-z0-9-]+$/', $hote)) return null;

  $ips = gethostbynamel($hote);
  if (!$ips) return null;
  $drapeaux = defined('FILTER_FLAG_GLOBAL_RANGE')
    ? FILTER_FLAG_GLOBAL_RANGE
    : FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE;
  foreach ($ips as $ip) {
    if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4 | $drapeaux) === false) return null;
  }
  return $ips[0];
}

// Adresse absolue d'un lien relatif à $base, null si le lien est vide
function resoudre(string $lien, string $base): ?string {
  $lien = trim($lien);
  if ($lien === '') return null;
  if (preg_match('#^[a-z][a-z0-9+.-]*:#i', $lien)) return $lien;

  $morceaux = parse_url($base);
  $schema = $morceaux['scheme'];
  $origine = $schema . '://' . $morceaux['host'] . (isset($morceaux['port']) ? ':' . $morceaux['port'] : '');
  if (str_starts_with($lien, '//')) return $schema . ':' . $lien;
  if (str_starts_with($lien, '/')) return $origine . $lien;

  $chemin = $morceaux['path'] ?? '/';
  if ($lien[0] === '?' || $lien[0] === '#') return $origine . $chemin . $lien;
  // Le lien remplace le dernier segment du chemin de base, puis ./ et ../ sont résolus
  $segments = [];
  foreach (explode('/', preg_replace('#[^/]*$#', '', $chemin) . $lien) as $segment) {
    if ($segment === '..') {
      if (count($segments) > 1) array_pop($segments);
    } elseif ($segment !== '.') {
      $segments[] = $segment;
    }
  }
  return $origine . implode('/', $segments);
}

// Contenu d'une adresse, ['adresse' => adresse finale, 'corps' => début du contenu], ou null :
// les redirections sont suivies une à une pour vérifier chaque destination
function lire(string $adresse): ?array {
  for ($etape = 0; $etape <= REDIRECTIONS_MAX; $etape++) {
    $ip = ip_publique($adresse);
    if ($ip === null) return null;
    $morceaux = parse_url($adresse);
    $port = $morceaux['port'] ?? (strtolower($morceaux['scheme']) === 'https' ? 443 : 80);

    $corps = '';
    $destination = null;
    $ch = curl_init($adresse);
    curl_setopt_array($ch, [
      // La connexion va à l'adresse IP vérifiée, même si le nom change entre-temps
      CURLOPT_RESOLVE => [$morceaux['host'] . ':' . $port . ':' . $ip],
      CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS,
      CURLOPT_FOLLOWLOCATION => false,
      CURLOPT_CONNECTTIMEOUT => DELAI,
      CURLOPT_TIMEOUT => DELAI,
      CURLOPT_USERAGENT => AGENT,
      CURLOPT_HTTPHEADER => ['Accept: text/html,application/xhtml+xml,application/manifest+json,application/json;q=0.9,*/*;q=0.5', 'Accept-Language: fr,en;q=0.8'],
      CURLOPT_ENCODING => '',
      CURLOPT_HEADERFUNCTION => function ($ch, string $ligne) use (&$destination): int {
        if (preg_match('/^location:\s*(\S+)/i', $ligne, $trouve)) $destination = $trouve[1];
        return strlen($ligne);
      },
      // Au-delà de la taille maximale, la lecture s'arrête : le début suffit pour l'en-tête de la page
      CURLOPT_WRITEFUNCTION => function ($ch, string $morceau) use (&$corps): int {
        $corps .= $morceau;
        return strlen($corps) > TAILLE_MAX ? 0 : strlen($morceau);
      },
    ]);
    curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);

    if ($code >= 300 && $code < 400 && $destination !== null) {
      $adresse = resoudre($destination, $adresse);
      if ($adresse === null) return null;
      continue;
    }
    if ($code !== 200) return null;
    return ['adresse' => $adresse, 'corps' => substr($corps, 0, TAILLE_MAX)];
  }
  return null;
}

// Attributs d'une balise HTML, noms en minuscules et valeurs décodées
function attributs(string $balise): array {
  preg_match_all('/([a-z][a-z0-9:-]*)\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s"\'>]+))/i', $balise, $trouves, PREG_SET_ORDER);
  $resultat = [];
  foreach ($trouves as $trouve) {
    $valeur = ($trouve[2] ?? '') . ($trouve[3] ?? '') . ($trouve[4] ?? '');
    $resultat[strtolower($trouve[1])] ??= html_entity_decode($valeur, ENT_QUOTES | ENT_HTML5, 'UTF-8');
  }
  return $resultat;
}

// Côté en pixels d'une icône : le plus grand de ses formats déclarés, ou une taille supposée
function taille(string $formats, string $adresse, string $type, bool $apple): int {
  $formats = strtolower($formats);
  if (preg_match('/\bany\b/', $formats)) return TAILLE_VECTORIELLE;
  if (preg_match_all('/(\d+)x(\d+)/', $formats, $trouves)) {
    return max(array_map(fn ($l, $h) => min((int) $l, (int) $h), $trouves[1], $trouves[2]));
  }
  if ($type === 'image/svg+xml' || preg_match('/\.svg(\?|#|$)/i', $adresse)) return TAILLE_VECTORIELLE;
  return $apple ? TAILLE_APPLE : TAILLE_INCONNUE;
}

// Plus grande icône en HTTPS déclarée par une page (balises de l'en-tête et manifeste), vide s'il
// n'y en a pas ; à égalité, la première trouvée
function icone_de(array $page): string {
  // Seul l'en-tête de la page est lu, et les commentaires sont retirés
  $html = preg_replace('/<!--.*?-->/s', '', $page['corps']);
  $fin = stripos($html, '</head>');
  if ($fin !== false) $html = substr($html, 0, $fin);
  $base = $page['adresse'];
  if (preg_match('/<base\b[^>]*>/i', $html, $balise)) {
    $base = resoudre(attributs($balise[0])['href'] ?? '', $base) ?? $base;
  }

  // Icônes candidates : [adresse, côté en pixels]
  $icones = [];
  $manifeste = null;
  preg_match_all('/<link\b[^>]*>/i', $html, $balises);
  foreach ($balises[0] as $balise) {
    $lien = attributs($balise);
    $rel = preg_split('/\s+/', strtolower(trim($lien['rel'] ?? '')));
    $href = resoudre($lien['href'] ?? '', $base);
    if ($href === null) continue;
    if (in_array('manifest', $rel, true)) {
      $manifeste ??= $href;
      continue;
    }
    $apple = (bool) array_intersect($rel, ['apple-touch-icon', 'apple-touch-icon-precomposed']);
    if (!$apple && !in_array('icon', $rel, true)) continue;
    $icones[] = [$href, taille($lien['sizes'] ?? '', $href, strtolower($lien['type'] ?? ''), $apple)];
  }

  // Icônes du manifeste, hors icônes monochromes ou à fond perdu (« maskable ») sans usage ordinaire
  if ($manifeste !== null && ($contenu = lire($manifeste)) !== null) {
    $donnees = json_decode($contenu['corps'], true);
    foreach (is_array($donnees['icons'] ?? null) ? $donnees['icons'] : [] as $icone) {
      if (!is_array($icone) || !is_string($icone['src'] ?? null)) continue;
      $usages = preg_split('/\s+/', strtolower(trim(is_string($icone['purpose'] ?? null) ? $icone['purpose'] : 'any')));
      if (!in_array('any', $usages, true)) continue;
      $src = resoudre($icone['src'], $contenu['adresse']);
      if ($src === null) continue;
      $formats = is_string($icone['sizes'] ?? null) ? $icone['sizes'] : '';
      $type = is_string($icone['type'] ?? null) ? strtolower($icone['type']) : '';
      $icones[] = [$src, taille($formats, $src, $type, false)];
    }
  }

  // Seules les icônes en HTTPS comptent : la page du nouvel onglet n'affiche que celles-là
  $meilleure = '';
  $cote = 0;
  foreach ($icones as [$adresse, $taille]) {
    if (stripos($adresse, 'https://') !== 0 || $taille <= $cote) continue;
    $meilleure = $adresse;
    $cote = $taille;
  }
  return $meilleure;
}

$demande = $_GET['url'] ?? '';
$morceaux = is_string($demande) ? parse_url($demande) : false;
if (!$morceaux || !isset($morceaux['scheme'], $morceaux['host'])) repondre(400);
$origine = strtolower($morceaux['scheme']) . '://' . strtolower($morceaux['host'])
  . (isset($morceaux['port']) ? ':' . $morceaux['port'] : '') . '/';
$adresse = $origine . ltrim($morceaux['path'] ?? '', '/');
if (ip_publique($adresse) === null) repondre(400);

// La page du raccourci d'abord (Google Maps a son icône, l'accueil de Google la sienne), puis l'accueil du site
$lue = false;
foreach (array_unique([$adresse, $origine]) as $page) {
  $contenu = lire($page);
  if ($contenu === null) continue;
  $lue = true;
  $icone = icone_de($contenu);
  if ($icone !== '') repondre(200, $icone);
}
$lue ? repondre(200) : repondre(502);
