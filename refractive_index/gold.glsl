// Reference For Complex Refractive Index Of Metals: Optical properties of metallic films for vertical-cavity optoelectronic devices
vec2 ComplexRefractiveIndex(in float l) {
    // Lorentz-Drude Model For Analytical Form Of Compelex Refractive Index Of Metals
    float E = 1239.842 / l;
    float E2 = E * E;

    // Plasma Energy Of The Given Metal
    float wp = 9.03;
    float f0 = 0.760;
    float g0 = 0.053;

    float f1 = 0.024;
    float g1 = 0.241;
    float w1 = 0.415;

    float f2 = 0.010;
    float g2 = 0.345;
    float w2 = 0.830;

    float f3 = 0.071;
    float g3 = 0.870;
    float w3 = 2.969;

    float f4 = 0.601;
    float g4 = 2.494;
    float w4 = 4.304;

    float f5 = 4.384;
    float g5 = 2.214;
    float w5 = 13.32;

    vec2 e = vec2(1.0, 0.0);
    e -= divc(vec2(f0 * wp * wp, 0.0), vec2(E2, g0 * E));
    e += divc(vec2(f1 * wp * wp, 0.0), vec2(w1 * w1 - E2, -g1 * E));
    e += divc(vec2(f2 * wp * wp, 0.0), vec2(w2 * w2 - E2, -g2 * E));
    e += divc(vec2(f3 * wp * wp, 0.0), vec2(w3 * w3 - E2, -g3 * E));
    e += divc(vec2(f4 * wp * wp, 0.0), vec2(w4 * w4 - E2, -g4 * E));
    e += divc(vec2(f5 * wp * wp, 0.0), vec2(w5 * w5 - E2, -g5 * E));
    // Extinction Coefficient Is Always Taken Positive, So Make Sure To Take Square Root With Positive Imaginary Part
    return sqrtc(e);
}
