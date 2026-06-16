float sdf(in vec3 p)
{
    vec3 p2 = p * p;
    return (dot(p2, p2) - 1.0) / (4.0 * 0.76);
}

float sdfmaterial(in vec3 p)
{
    return 0.0;
}
