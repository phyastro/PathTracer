
float valueNoise(vec2 uv) {
	vec2 i = floor(uv);
	vec2 p = fract(uv);
	float a = hash(i);
	float b = hash(i + vec2(1.0, 0.0));
	float c = hash(i + vec2(0.0, 1.0));
	float d = hash(i + vec2(1.0, 1.0));
    vec2 u = p * p * p * (p * (6.0 * p - 15.0) + 10.0);
    float n1 = mix(a, c, u.y);
	float n2 = mix(b, d, u.y);
	return mix(n1, n2, u.x);
}

float terrian(in vec2 xz) {
    float noise = 0.0;
    for (int i = -3; i < 10; i++) {
        noise += valueNoise(xz * pow(2.0, i)) * pow(2.0, -i);
    }
    return noise;
}

float sdf(in vec3 p) {
    return smin(0.5 * (p.y - terrian(p.xz)), p.y - 9.0, 1.0);
}

float sdfmaterial(in vec3 p)
{
    return 0.0;
}
