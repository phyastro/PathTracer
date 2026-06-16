float sdf(in vec3 p)
{
    return 0.2 * (length(p) - 1.0) + 0.8 * 0.05 * (sin(p.x * 20.0) * sin(p.y * 20.0) * sin(p.z * 20.0));
}

float sdfmaterial(in vec3 p)
{
    return 0.0;
}
