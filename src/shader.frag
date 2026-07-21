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
    int ISO;
    float cameraSize;
    float apertureSize;
    float apertureDist;
    float focalDistance;
    int flags;
};

int tonemap = flags & 0xF;
int mode = (flags >> 4) & 0xF;
bool isAccumulate = ((flags >> 8) & 1) != 0;
bool isTemporalReproj = ((flags >> 9) & 1) != 0;
bool isBloom = ((flags >> 10) & 1) != 0;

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

// DEUCES Biophotometric Tonemap by Ted(Kerdek)
vec3 DEUCESBioPhotometric(in vec3 x) {
    // e^(-0.25 / x)
    return exp(-0.25 / x);
}

vec3 Processing(in vec3 inColor) {
    inColor = IlluminantEToD65(inColor);
    vec3 outColor = max(XYZToRGB(inColor), 0.0);
    if (tonemap == 1)
        outColor = Reinhard(outColor);
    if (tonemap == 2)
        outColor = ACESFilm(outColor);
    if (tonemap == 3)
        outColor = DEUCESBioPhotometric(outColor);
    outColor = vec3(sRGBCompanding(outColor.x), sRGBCompanding(outColor.y), sRGBCompanding(outColor.z));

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
