// Shared by the project and portfolio buttons. Keep the animated light from each original
// material and use it to shade the gold, including its diagonal reflections.
export const MENU_GOLD = `
vec3 menuGold(vec2 uv, vec3 material) {
  float light = dot(material, vec3(.30, .59, .11));
  float y = (uv.y + uv.x * .37) / 1.37;
  float x = uv.x + (uv.y - .5) * .09;
  float shine = .30 * bell(x - .12, .08) + .46 * bell(x - .42, .10) + .67 * bell(x - .80, .10);
  // Champagne above the darker reflection, deep gold below it.
  vec3 c = mix(vec3(1.16, .98, .63), vec3(.99, .72, .33), smoothstep(.24, .49, y));
  c = mix(c, vec3(.79, .57, .19), smoothstep(.46, .55, y));
  c = mix(c, vec3(1.17, .86, .39), smoothstep(.55, .91, y));
  c = mix(c, vec3(1.24, 1.04, .78), shine);
  return c + vec3(.77, .73, .62) * (light - .62);
}`;
