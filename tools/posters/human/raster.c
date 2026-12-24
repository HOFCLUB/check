/* triangles to pixels: which triangle, where on it, how deep. x right, y up (row 0 is the top), z towards us. gcc -O3 -shared -fPIC */
#include <math.h>
#include <string.h>
void raster(int W, int H, int nt, const int *T, const float *V, const float *cut, int *tid, float *bu, float *bv, float *zb) {
  for (int t = 0; t < nt; t++) { const float *a = V + 3*T[3*t], *b = V + 3*T[3*t+1], *c = V + 3*T[3*t+2]; float ax=a[0], ay=H-a[1], bx=b[0], by=H-b[1], cx=c[0], cy=H-c[1]; float d = (bx-ax)*(cy-ay)-(cx-ax)*(by-ay); if (fabsf(d) < 1e-9f) continue; float inv = 1/d;
    int x0 = floorf(fminf(ax,fminf(bx,cx))-.5f), x1 = ceilf(fmaxf(ax,fmaxf(bx,cx))-.5f), y0 = floorf(fminf(ay,fminf(by,cy))-.5f), y1 = ceilf(fmaxf(ay,fmaxf(by,cy))-.5f); if (x0<0) x0=0; if (y0<0) y0=0; if (x1>=W) x1=W-1; if (y1>=H) y1=H-1;
    float ca = cut ? cut[T[3*t]] : 1, cb = cut ? cut[T[3*t+1]] : 1, cc = cut ? cut[T[3*t+2]] : 1; if (ca <= 0 && cb <= 0 && cc <= 0) continue;
    for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { float px = x+.5f-ax, py = y+.5f-ay, u = (px*(cy-ay)-(cx-ax)*py)*inv, v = ((bx-ax)*py-px*(by-ay))*inv; if (u < -1e-5f || v < -1e-5f || u+v > 1.00001f) continue; float w = 1-u-v; if (w*ca+u*cb+v*cc <= 0) continue; float z = w*a[2]+u*b[2]+v*c[2]; int i = y*W+x; if (z > zb[i]) { zb[i] = z; tid[i] = t; bu[i] = u; bv[i] = v; } } } }
