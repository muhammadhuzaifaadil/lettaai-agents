import { ApiProperty } from "@nestjs/swagger"

export class matterhookdto
{
    @ApiProperty()
    text:string
    @ApiProperty()
    user_id:string
    @ApiProperty()
    team_domain:string
    @ApiProperty()    
    channel_name:string
    @ApiProperty()
    token:string
    @ApiProperty()
    team_id:string
    @ApiProperty()
    channel_id:string
    
}