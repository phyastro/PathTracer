#version 450

layout(set = 0, binding = 1, rgba32f) uniform readonly imageBuffer texelBuffer1;
layout(set = 0, binding = 2, rgba32f) uniform readonly imageBuffer texelBuffer2;

layout(push_constant) uniform PushConstants {
    ivec2 resolution;
    vec2 uvCenter;
    vec2 cameraAngle;
    vec2 prevCameraAngle;
    vec4 cameraPos;
    vec4 prevCameraPos;
    float uvSize;
    int windowFrame;
    int renderFrame;
    int currentSamples;
    int res;
    int workGroupY;
    int workGroupYSize;
    float FPS;
    float persistence;
    int pathLength;
    float eV;
    float cameraSize;
    float apertureSize;
    float apertureDist;
    float focalDistance;
    int flags;
    float SDFRes;
    float L50;
    float steepness;
};

int tonemap = flags & 0xF;
int mode = (flags >> 4) & 0xF;
bool isAccumulate = ((flags >> 8) & 1) != 0;
bool isTemporalReproj = ((flags >> 9) & 1) != 0;
bool isBloom = ((flags >> 10) & 1) != 0;
bool isHDR = ((flags >> 12) & 1) != 0;

layout(location = 0) out vec4 processorColor;

// http://www.brucelindbloom.com/Eqn_ChromAdapt.html
vec3 IlluminantEToD65(vec3 XYZ) {
    // Bradford Chromatic Adaptation From Reference White Illuminant E To Illuminant D65
    mat3 m = mat3(0.9531874, -0.0265906, 0.0238731,
            -0.0382467, 1.0288406, 0.0094060,
            0.0026068, -0.0030332, 1.0892565);
    return XYZ * m;
}

// http://www.brucelindbloom.com/Eqn_RGB_XYZ_Matrix.html
// https://en.wikipedia.org/wiki/SRGB
// Converts 2 Degree CIE XYZ To sRGB With BT.709 Standard
vec3 XYZToRGB(vec3 XYZ) {
    // Transformation From XYZ To sRGB Color Space With Illuminant D65 As Reference White
    mat3 m = mat3(3.2404542, -1.5371385, -0.4985314,
            -0.9692660, 1.8760108, 0.0415560,
            0.0556434, -0.2040259, 1.0572252);
    return XYZ * m;
}

float sRGBCompanding(in float x) {
    // Companding For sRGB Displays
    x = clamp(x, 0.0, 1.0);
    if (x <= 0.0031308) {
        x = 12.92 * x;
    } else {
        x = 1.055 * pow(x, 1.0 / 2.4) - 0.055;
    }
    return x;
}

vec3 Reinhard(in vec3 x) {
    // x / (1 + x)
    return x / (1.0 + x);
}

// https://knarkowicz.wordpress.com/2016/01/06/aces-filmic-tone-mapping-curve/
vec3 ACESFilm(in vec3 x) {
    // x(ax + b) / (x(cx + d) + e)
    float a = 2.51;
    float b = 0.03;
    float c = 2.43;
    float d = 0.59;
    float e = 0.14;
    return x * (a * x + b) / (x * (c * x + d) + e);
}

// -------------------------------------------
// https://github.com/TheRealMJP/BakingLab/blob/master/BakingLab/ACES.hlsl
// Baking Lab: http://mynameismjp.wordpress.com/
// Code Written By Stephen Hill (@self_shadow)

// sRGB => XYZ => D65_2_D60 => AP1 => RRT_SAT
const mat3 ACESInputMat = {
    {0.59719, 0.35458, 0.04823},
    {0.07600, 0.90834, 0.01566},
    {0.02840, 0.13383, 0.83777}
};

// ODT_SAT => XYZ => D60_2_D65 => sRGB
const mat3 ACESOutputMat = {
    { 1.60475, -0.53108, -0.07367},
    {-0.10208,  1.10813, -0.00605},
    {-0.00327, -0.07276,  1.07602}
};

vec3 RRTAndODTFit(vec3 v) {
    vec3 a = v * (v + 0.0245786) - 0.000090537;
    vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
    return a / b;
}

vec3 ACESFitted(vec3 color) {
    color *= 1.985; // Constant Multiplied To Make The Brightness Similar To Others
    color = color * ACESInputMat;
    color = RRTAndODTFit(color);
    color = color * ACESOutputMat;
    return clamp(color, vec3(0.0), vec3(1.0));
}
// -------------------------------------------

// DEUCES Biophotometric Tonemap by Ted(Kerdek)
vec3 DEUCESBioPhotometric(in vec3 x) {
    // e^(-0.25 / x)
    return exp(-0.25 / x);
}

// Naka-Rushton Function, Which Is Used To Model Activation Of Visual Neurons, Is Used For Tonemapping
vec3 NakaRuston(in vec3 x) {
    // L^n / (L50^n + L^n)
    return pow(x, vec3(steepness)) / (pow(L50, steepness) + pow(x, vec3(steepness)));
}

vec3 Processing(in vec3 inColor) {
    // Change The Exposure Of The Scene
    // (6.25 * 10^-6) * 1.16 = 7.25 * 10^-6, (7.25 * 10^-6) * 1600 = 0.0116
    inColor *= eV * 0.0116;
    inColor = IlluminantEToD65(inColor);
    vec3 outColor = max(XYZToRGB(inColor), 0.0);
    if (tonemap == 1)
        outColor = Reinhard(outColor);
    if (tonemap == 2)
        outColor = ACESFilm(outColor);
    if (tonemap == 3)
        outColor = ACESFitted(outColor);
    if (tonemap == 4)
        outColor = DEUCESBioPhotometric(outColor);
    if (tonemap == 5)
        outColor = NakaRuston(outColor);
    if (!isHDR) {
        outColor = vec3(sRGBCompanding(outColor.x), sRGBCompanding(outColor.y), sRGBCompanding(outColor.z));
    }

    return outColor;
}

int D2ToD1(vec2 coords) {
    return int(coords.x) + resolution.x * int(coords.y);
}

void main() {
    int pos = D2ToD1(vec2(ivec2(ivec2(gl_FragCoord.x, gl_FragCoord.y) / res) * res));
    vec3 rendererColor = vec3(0.0);
    if (((windowFrame % 2) != 0) || (currentSamples > 0)) {
        rendererColor = imageLoad(texelBuffer1, pos).xyz;
    } else {
        rendererColor = imageLoad(texelBuffer2, pos).xyz;
    }
    if (mode == 0) {
        processorColor = vec4(Processing(rendererColor), 1.0);
    } else {
        processorColor = vec4(rendererColor, 1.0);
    }
}
