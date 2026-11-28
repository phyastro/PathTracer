// Mandelbulb 3D
// http://blog.hvidtfeldts.net/index.php/2011/09/distance-estimated-3d-fractals-v-the-mandelbulb-different-de-approximations/
vec2 mandelbulb(in vec3 p) {
    vec3 z = p;
    float r = length(z);
    float dr = 1.0;

    for (int i = 0; i < 7; i++) {
        float invr = 1.0 / r;
        r *= r;
        r *= r;
        r *= r;

        // Differentiate f_n(c) w.r.t c
        // Scalar Derivative
        dr = 8.0 * r * invr * dr + 1.0;
        float invl = inversesqrt(dot(vec2(z.x, z.z), vec2(z.x, z.z)));

        // f_n(c) = f_n-1(c)^8 + c
        // Using Chebyshev Polynomials
        // Faster Than Inverse Trigonometric Functions
        vec2 cos1 = vec2(z.z * invl, z.y * invr);
        vec2 sin1 = vec2(z.x * invl, invr / invl);
        vec2 cos2 = cos1 * cos1;
        vec2 cos8 = fma(fma(fma(fma(vec2(128.0), cos2, vec2(-256.0)), cos2, vec2(160.0)), cos2, vec2(-32.0)), cos2, vec2(1.0));
        vec2 sin8 = fma(fma(fma(vec2(128.0), cos2, vec2(-192.0)), cos2, vec2(80.0)), cos2, vec2(-8.0)) * sin1 * cos1;
        z = fma(vec3(sin8.x * sin8.y, cos8.y, cos8.x * sin8.y), vec3(r), p);

        // f_n(c) = f_n-1(c)^8 + c
        // Using Inverse Trigonometric Functions
        // For Some Reason acos Is Much Faster Than atan For Me
        //float theta = 8.0 * acos(z.z * invl);
        //float phi = 8.0 * acos(z.y * invr);
        //z = r * vec3(sin(theta) * sin(phi), cos(phi), cos(theta) * sin(phi)) + p;
        r = length(z);

        // This Is Placed At Bottom Otherwise We Waste The Last Iteration Calculation
        if (r > 16.0) {
            break;
        }
    }

    // DE Approximation
    return vec2(0.5 * log(r) * r / dr, r);
}

float sdf(in vec3 p)
{
    p -= vec3(6.0, 0.0, 0.0);
    float s1 = length(p) - 1.0;
    float s2 = length(vec3(p.x, p.y - 1.0, p.z)) - 0.7;
    float s3 = length(vec3(p.x - 0.25, p.y - 1.25, p.z - 0.5)) - 0.25;
    float s4 = length(vec3(p.x + 0.25, p.y - 1.25, p.z - 0.5)) - 0.25;
    return smin(mandelbulb(p + vec3(6.0, 0.0, 0.0)).x, smin(smin(smin(s1, s2), s3), s4));
}

float sdfmaterial(in vec3 p)
{
    float factor = abs(sin(3.0 * dot(p, p) + 1.5 * mandelbulb(p).y));
    return mix(3.0, 4.0, factor);
}
