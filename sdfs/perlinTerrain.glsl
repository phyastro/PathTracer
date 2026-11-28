vec2 randomVector(in vec2 uv) {
	float theta = 2.0 * PI * hash(uv);
	return vec2(cos(theta), sin(theta));
}

float perlinNoise(in vec2 uv) {
	vec2 p = fract(uv);
	vec2 i = floor(uv);
	vec2 v11 = randomVector(i);
	vec2 v12 = randomVector(i + vec2(0.0, 1.0));
	vec2 v21 = randomVector(i + vec2(1.0, 0.0));
	vec2 v22 = randomVector(i + vec2(1.0, 1.0));
	vec2 p11 = p;
	vec2 p12 = p - vec2(0.0, 1.0);
	vec2 p21 = p - vec2(1.0, 0.0);
	vec2 p22 = p - vec2(1.0, 1.0);
	float n11 = dot(v11, p11);
	float n12 = dot(v12, p12);
	float n21 = dot(v21, p21);
	float n22 = dot(v22, p22);
	vec2 u = p * p * p * (p * (6.0 * p - 15.0) + 10.0);
	//vec2 u = p * p * (3.0 - 2.0 * p);
	float n1 = mix(n11, n12, u.y);
	float n2 = mix(n21, n22, u.y);
	return mix(n1, n2, u.x);
}

float terrian(in vec2 xz) {
    float noise = 0.0;
    for (int i = -3; i < 10; i++) {
        noise += perlinNoise(xz * pow(2.0, i)) * pow(2.0, -i);
    }
    return noise;
}

float sdf(in vec3 p) {
    return 0.3 * (p.y - terrian(p.xz));
}

float sdfmaterial(in vec3 p)
{
    return 0.0;
}
