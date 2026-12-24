/* Works out what is in front of what for a jointed figure, so it can be inked as a flat drawing.
   in:  int W,H,frames,lights; float light[3*lights]; then per frame int n, float prim[n][24]
   out: per frame W*H cells of 16 bytes: int16 part, int8 normal x3, uint8 in-shadow bits, int16 depth*32, int16 place on the part x3 (*64), int16 spare
   prim: 0 type, 1 group, 2 blend, 3-5 a, 6-8 b, 9 ra, 10 rb, 11-19 R (world to local, rows), 20 bump */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
typedef float f; typedef struct { f x, y, z; } v3;
static inline v3 V(f x, f y, f z) { v3 r = {x, y, z}; return r; }
static inline v3 sub(v3 a, v3 b) { return V(a.x-b.x, a.y-b.y, a.z-b.z); }
static inline v3 add(v3 a, v3 b) { return V(a.x+b.x, a.y+b.y, a.z+b.z); }
static inline v3 mul(v3 a, f s) { return V(a.x*s, a.y*s, a.z*s); }
static inline f dot(v3 a, v3 b) { return a.x*b.x + a.y*b.y + a.z*b.z; }
static inline f len(v3 a) { return sqrtf(dot(a, a)); }
static inline f cl(f v, f a, f b) { return v < a ? a : v > b ? b : v; }
typedef struct { int t, g; f k; v3 a, b; f ra, rb, R[9], bump, fq; v3 bc; f br; } P;
static int W, H, NL; static v3 L[5];
static inline v3 loc(const P *p, v3 q) { v3 d = sub(q, p->a); return V(p->R[0]*d.x+p->R[1]*d.y+p->R[2]*d.z, p->R[3]*d.x+p->R[4]*d.y+p->R[5]*d.z, p->R[6]*d.x+p->R[7]*d.y+p->R[8]*d.z); }
static inline f rcone(f y, f r, f h, f r1, f r2) { f b = (r1-r2)/h; if (b > .999f) b = .999f; if (b < -.999f) b = -.999f; f a = sqrtf(1-b*b), k = -b*r + a*y; if (k < 0) return sqrtf(r*r+y*y)-r1; if (k > a*h) return sqrtf(r*r+(y-h)*(y-h))-r2; return r*a + y*b - r1; }
static f ev(const P *p, v3 q) { f d;
  switch (p->t) {
    case 0: { v3 ba = sub(p->b, p->a), pa = sub(q, p->a); f h = len(ba); if (h < .01f) return len(pa) - p->ra; f y = dot(pa, ba)/h; f r2 = dot(pa, pa) - y*y; d = rcone(y, sqrtf(r2 > 0 ? r2 : 0), h, p->ra, p->rb); break; }
    case 1: { v3 l = loc(p, q); v3 e = V(l.x/p->b.x, l.y/p->b.y, l.z/p->b.z); f k0 = len(e); v3 g = V(e.x/p->b.x, e.y/p->b.y, e.z/p->b.z); f k1 = len(g); f m = fminf(p->b.x, fminf(p->b.y, p->b.z)); d = k0 < .001f ? -m : k0*(k0-1)/k1; break; }
    case 2: { v3 l = loc(p, q); f x = fabsf(l.x)-p->b.x+p->ra, y = fabsf(l.y)-p->b.y+p->ra, z = fabsf(l.z)-p->b.z+p->ra; d = len(V(fmaxf(x,0), fmaxf(y,0), fmaxf(z,0))) + fminf(fmaxf(x, fmaxf(y, z)), 0) - p->ra; break; }
    case 3: { v3 l = loc(p, q); f r = sqrtf(l.x*l.x+l.y*l.y)-p->ra; d = sqrtf(r*r+l.z*l.z)-p->rb; break; }
    case 4: { v3 l = loc(p, q); f s = p->b.x; d = rcone(l.y, sqrtf(l.x*l.x/(s*s)+l.z*l.z), p->b.y, p->ra, p->rb) * fminf(s, 1); break; }
    case 5: { v3 l = loc(p, q); f h = p->b.y, r1 = p->ra, r2 = p->rb, x = sqrtf(l.x*l.x+l.z*l.z), y = l.y; f k1x = r2, k1y = h, k2x = r2-r1, k2y = 2*h; f cax = x - fminf(x, y < 0 ? r1 : r2), cay = fabsf(y)-h; f t = cl(((k1x-x)*k2x+(k1y-y)*k2y)/(k2x*k2x+k2y*k2y), 0, 1); f cbx = x-k1x+k2x*t, cby = y-k1y+k2y*t; f s = (cbx < 0 && cay < 0) ? -1 : 1; d = s*sqrtf(fminf(cax*cax+cay*cay, cbx*cbx+cby*cby)) - p->b.z; break; }
    default: d = 1e6f; }
  if (p->bump > 0 && d < 30) { v3 l = sub(q, p->a); f w = p->fq; d -= p->bump * (sinf(l.x*w+p->g)*sinf(l.y*w*1.1f)*sinf(l.z*w*.9f+1)); }
  return d; }
typedef struct { f d; int id; } Hit;
static Hit field(const P *p, const int *ix, int n, v3 q, f lim) { Hit h = {lim, -1}; f gd[96]; int gi[96]; f gb[96]; int used[96], nu = 0; for (int i = 0; i < n; i++) { const P *c = p + ix[i]; f bd = len(sub(q, c->bc)) - c->br; if (bd > h.d + 12) continue; f d = ev(c, q); int g = c->g, j = -1; for (int u = 0; u < nu; u++) if (used[u] == g) { j = u; break; } if (j < 0) { j = nu < 95 ? nu++ : 94; used[j] = g; gd[j] = d; gb[j] = d; gi[j] = ix[i]; } else { if (d < gb[j]) { gb[j] = d; gi[j] = ix[i]; } f k = c->k; if (k > .01f) { f e = fmaxf(k - fabsf(gd[j]-d), 0)/k; gd[j] = fminf(gd[j], d) - e*e*k*.25f; } else gd[j] = fminf(gd[j], d); } if (gd[j] < h.d) h.d = gd[j]; }
  f b = 1e9f; for (int u = 0; u < nu; u++) if (gd[u] < b) { b = gd[u]; h.id = gi[u]; h.d = b; } return h; }
#include <stdint.h>
#pragma pack(push, 1)
typedef struct { int16_t id; int8_t n[3]; uint8_t sh; int16_t z, l[3], sp; } Cell;
#pragma pack(pop)
typedef struct { P *p; int n; Cell *out; int k; } Job;
static int16_t q16(f v, f s) { v = v*s; return (int16_t)(v > 32000 ? 32000 : v < -32000 ? -32000 : v); }
static void *run(void *v) { Job *J = v; const P *p = J->p; int n = J->n; int *act = malloc(sizeof(int)*(n+1)), *all = malloc(sizeof(int)*(n+1)); for (int i = 0; i < n; i++) all[i] = i; f ztop = -1e9f, zbot = 1e9f; for (int i = 0; i < n; i++) { ztop = fmaxf(ztop, p[i].bc.z+p[i].br); zbot = fminf(zbot, p[i].bc.z-p[i].br); } ztop += 2;
  for (int y = J->k; y < H; y += 2) for (int x = 0; x < W; x++) { Cell *o = J->out + y*W+x; memset(o, 0, sizeof(Cell)); o->id = -1; f px = x+.5f, py = H-y-.5f; int na = 0; for (int i = 0; i < n; i++) { f dx = p[i].bc.x-px, dy = p[i].bc.y-py, r = p[i].br+1; if (dx*dx+dy*dy < r*r) act[na++] = i; } if (!na) continue; f z = ztop; Hit h; int ok = 0; for (int i = 0; i < 110; i++) { h = field(p, act, na, V(px, py, z), 400); if (h.id >= 0 && h.d < .06f) { ok = 1; break; } z -= fmaxf(h.d*.8f, .08f); if (z < zbot) break; } if (!ok) continue; v3 q = V(px, py, z); f e = .3f; v3 g; g.x = field(p, act, na, V(px+e, py, z), 400).d - field(p, act, na, V(px-e, py, z), 400).d; g.y = field(p, act, na, V(px, py+e, z), 400).d - field(p, act, na, V(px, py-e, z), 400).d; g.z = field(p, act, na, V(px, py, z+e), 400).d - field(p, act, na, V(px, py, z-e), 400).d; f l = len(g); g = l > 1e-5f ? mul(g, 1/l) : V(0, 0, 1);
    const P *c = p + h.id; v3 lc; if (c->t == 0) { v3 ba = sub(c->b, c->a), pa = sub(q, c->a); f hh = len(ba); lc = V(hh > .01f ? dot(pa, ba)/(hh*hh)*16 : 0, pa.x, pa.y); } else lc = loc(c, q); o->id = h.id; o->n[0] = g.x*127; o->n[1] = g.y*127; o->n[2] = g.z*127; o->z = q16(z, 32); o->l[0] = q16(lc.x, 64); o->l[1] = q16(lc.y, 64); o->l[2] = q16(lc.z, 64);
    for (int k = 0; k < NL; k++) { if (dot(g, L[k]) <= .02f) { o->sh |= 1 << k; continue; } f t = 5; v3 q0 = add(q, mul(g, 2.4f)); for (int i = 0; i < 26; i++) { f d = field(p, all, n, add(q0, mul(L[k], t)), 60).d; if (d < .5f) { o->sh |= 1 << k; break; } t += fmaxf(d, 1.5f); if (t > 260) break; } } }
  free(all); free(act); return 0; }
int main(int c, char **v) { FILE *in = fopen(v[1], "rb"), *out = fopen(v[2], "wb"); int hd[4]; if (fread(hd, 4, 4, in) != 4) return 1; W = hd[0]; H = hd[1]; NL = hd[3]; f ld[15]; if (fread(ld, 4, 3*NL, in) != (size_t)3*NL) return 1; for (int i = 0; i < NL; i++) { L[i] = V(ld[i*3], ld[i*3+1], ld[i*3+2]); L[i] = mul(L[i], 1/len(L[i])); }
  Cell *buf = malloc((size_t)W*H*sizeof(Cell)); for (int fr = 0; fr < hd[2]; fr++) { int n; if (fread(&n, 4, 1, in) != 1) return 1; P *p = calloc(n+1, sizeof(P)); for (int i = 0; i < n; i++) { f r[24]; if (fread(r, 4, 24, in) != 24) return 1; P *q = p+i; q->t = r[0]; q->g = r[1]; q->k = r[2]; q->a = V(r[3], r[4], r[5]); q->b = V(r[6], r[7], r[8]); q->ra = r[9]; q->rb = r[10]; memcpy(q->R, r+11, 36); q->bump = r[20]; q->fq = r[21]; switch (q->t) { case 0: q->bc = mul(add(q->a, q->b), .5f); q->br = len(sub(q->b, q->a))*.5f + fmaxf(q->ra, q->rb); break; case 1: q->bc = q->a; q->br = fmaxf(q->b.x, fmaxf(q->b.y, q->b.z)); break; case 2: q->bc = q->a; q->br = len(q->b); break; case 3: q->bc = q->a; q->br = q->ra+q->rb; break; case 4: { v3 u = V(q->R[3], q->R[4], q->R[5]); q->bc = add(q->a, mul(u, q->b.y*.5f)); q->br = q->b.y*.5f + fmaxf(q->ra, q->rb)*fmaxf(1, q->b.x); break; } case 5: q->bc = q->a; q->br = sqrtf(q->b.y*q->b.y + fmaxf(q->ra, q->rb)*fmaxf(q->ra, q->rb)) + q->b.z; } q->br += q->k*.3f + q->bump; }
    pthread_t th[2]; Job J[2]; for (int i = 0; i < 2; i++) { J[i] = (Job){p, n, buf, i}; pthread_create(&th[i], 0, run, &J[i]); } for (int i = 0; i < 2; i++) pthread_join(th[i], 0); fwrite(buf, sizeof(Cell), (size_t)W*H, out); free(p); }
  fclose(out); return 0; }
