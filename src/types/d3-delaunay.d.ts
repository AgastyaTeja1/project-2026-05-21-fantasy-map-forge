declare module 'd3-delaunay' {
  export class Delaunay<P = [number, number]> {
    constructor(points: ArrayLike<number>);
    static from<P>(
      points: Iterable<P>,
      fx?: (p: P) => number,
      fy?: (p: P) => number
    ): Delaunay<P>;
    readonly points: Float64Array;
    readonly halfedges: Int32Array;
    readonly hull: Uint32Array;
    readonly triangles: Uint32Array;
    readonly inedges: Int32Array;
    neighbors(i: number): Iterable<number>;
    voronoi(bounds?: [number, number, number, number]): Voronoi<P>;
  }

  export class Voronoi<P = [number, number]> {
    readonly delaunay: Delaunay<P>;
    readonly circumcenters: Float64Array;
    readonly vectors: Float64Array;
    readonly xmin: number;
    readonly ymin: number;
    readonly xmax: number;
    readonly ymax: number;
    cellPolygon(i: number): Float64Array | null;
    cellPolygons(): Iterable<Float64Array & { index: number }>;
    contains(i: number, x: number, y: number): boolean;
    find(x: number, y: number, i?: number): number;
    neighbors(i: number): Iterable<number>;
  }
}
