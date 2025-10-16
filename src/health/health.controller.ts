import { Controller, Get } from '@nestjs/common';

@Controller('health')
class HealthController {

    @Get()
    root() {
        return { ok: true };
    }

}

export default HealthController;