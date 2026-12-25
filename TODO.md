### TO DO:
1. 2. Add Diffuse BRDF Option, Clearcoat On Materials, Add More Spectrum Curves If Possible, Send More Data By Using Storage Buffers? Then We Can Add Approximate Multi-Scattering GGX Through Tabular Values, Add Options For Refractive Index Curves With Wavelength, Deal With The Problem Of Intersection Of Different Refractive Index Materials
3. Add Procedural Textures For Analytical Objects Setting And Time Parameter For All Objects For Animation
4. Allow SDFs To Be Light Sources(Hence Possibly Integrate Material And Light Header), And Implement A Better Individual Light Source Sampling Method Than Uniform Light Source Sampling (Eg: Right Now Even While Inside A Light Source, It Will Unnecessarily Try To Sample Other Light Sources)
5. Model Efficient Terrains Using Ray Marching
6. Model Forest And Foliage For The Terrain With Efficient Ray Marching
7. Add Volumetric Scattering
8. Add Subsurface Scattering Through Surfaces, Skin And Leaves Rendering
9. Hair Rendering
10. Try To Exploit More Paths With Limited Intersection Tests(Connecting Vertices Of The Path)
11. Try A Special Case Of BDPT
12. Try Z-Sobol Sampler For Rendering
13. Try RESTIR

### Ideas On Optimization Of SDF Rendering:
1. Over-Relaxation Sphere Tracing
2. Approximate Surface As Plane Method **Note: Only Works For "Single" Convex Isolated Surfaces**
3. Bounding Box Method:
   1. Use Bounding Box Around SDFs, With Evaluating Only When The Ray Intersects Bounding Box
   2. Use Only The Surfaces Inside Bounding Box For SDF Evaluation
   3. Possibly Use BVH For Boxes To Optimize Rendering
4. Dynamic Resolution Method:
   1. When The Surface Has Fine Details, Use Those For Evaluation Only When The Ray Comes Close Enough To The Surface
   2. For Fractals, Lower Iterations Are To Be Used When Further Away, And Iteratively Increasing Them As The Ray Comes Closer To The Surface
   3. Another Potential Optimization Method, The Surface Could Be Approximated By Entirely Another SDF When The Ray Is Further Away, Potentially By A Convex Surface So That Method 2 Can Be Applied, But Since There Is Bounding Box, This Probably Won't Be Of Much Use
5. Repeated Object Rendering Can Be Done By Using Floor Function On Rays, Instead Of Using Repeat Function On SDF Directly, Because You Lose Many Optimization Methods To Apply And The SDF Calculation Will Be More Complicated
