export class ByteUtil {
  private static readonly BYTES_PER_UNIT: number = 1024;
  private static readonly SIZE_UNITS: readonly string[] = ['B', 'KB', 'MB', 'GB'];
  private static readonly SIZE_DECIMALS: number = 2;

  public static formatSize(bytes: number = 0): string {
    if (bytes <= 0) return `0 ${ByteUtil.SIZE_UNITS[0]}`;

    const exponent: number = Math.min(
      Math.floor(Math.log(bytes) / Math.log(ByteUtil.BYTES_PER_UNIT)),
      ByteUtil.SIZE_UNITS.length - 1,
    );
    const value: number = bytes / Math.pow(ByteUtil.BYTES_PER_UNIT, exponent);

    return `${parseFloat(value.toFixed(ByteUtil.SIZE_DECIMALS))} ${ByteUtil.SIZE_UNITS[exponent]}`;
  }

  public static getKilobytes(count: number): number {
    return count * ByteUtil.BYTES_PER_UNIT;
  }

  public static getMegabytes(count: number): number {
    return ByteUtil.getKilobytes(count * ByteUtil.BYTES_PER_UNIT);
  }

  public static getGigabytes(count: number): number {
    return ByteUtil.getMegabytes(count * ByteUtil.BYTES_PER_UNIT);
  }

  public static getSizeInKilobytes(bytes: number): number {
    return bytes / ByteUtil.getKilobytes(1);
  }

  public static getSizeInMegabytes(bytes: number): number {
    return bytes / ByteUtil.getMegabytes(1);
  }
}
