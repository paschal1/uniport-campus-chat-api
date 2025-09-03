import { IsEmail, Matches, IsString } from 'class-validator';

export class CreateUserDto {
  @IsString()
  fullName: string;

  @IsEmail()
  @Matches(/@uniport\.edu\.ng$/, { message: 'Only @uniport.edu.ng emails are allowed' })
  email: string;

  @IsString()
  @Matches(/^U20\d{2}[\w\/]*$/, {
    message: "Matric No must start with 'U' followed by year, then letters/numbers/slashes",
  })
  matNo: string;

  @IsString()
  address: string;
}
