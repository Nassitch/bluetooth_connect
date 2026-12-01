export class AngleUtil {
  private static readonly RIGHT_ANGLE_DEGREES: number = 90;
  private static readonly HALF_TURN_DEGREES: number = 180;

  public static toRadians(degrees: number): number {
    return (degrees * Math.PI) / AngleUtil.HALF_TURN_DEGREES;
  }

  public static toDegrees(radians: number): number {
    return (radians * AngleUtil.HALF_TURN_DEGREES) / Math.PI;
  }

  public static axisDelta(from: number, to: number): number {
    const halfTurn: number = AngleUtil.HALF_TURN_DEGREES;
    const shifted: number = (to - from + AngleUtil.RIGHT_ANGLE_DEGREES) % halfTurn;
    return ((shifted + halfTurn) % halfTurn) - AngleUtil.RIGHT_ANGLE_DEGREES;
  }
}
