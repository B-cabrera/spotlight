import { StatusCodes } from 'http-status-codes';

export class SpotlightError {
  public status: StatusCodes;
  public message: string;

  private constructor(status: StatusCodes, message: string) {
    this.status = status;
    this.message = message;
  }

  public static fromMessage(message: string) {
    return new this(StatusCodes.INTERNAL_SERVER_ERROR, message);
  }

  public static fromStatusCode(code: StatusCodes) {
    return new this(code, 'Something went wrong');
  }

  public static fromStatusCodeAndMessage(code: StatusCodes, message: string) {
    return new this(code, message);
  }
}
