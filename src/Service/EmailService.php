<?php

namespace App\Service;

use Symfony\Component\DependencyInjection\ParameterBag\ParameterBagInterface;
use Symfony\Component\Filesystem\Filesystem;

class EmailService
{
    private $projectDir;
    private $filesystem;

    public function __construct(ParameterBagInterface $params)
    {
        $this->projectDir = $params->get('kernel.project_dir');
        $this->filesystem = new Filesystem();
    }

    public function sendConfirmationEmail(string $email, string $token): void
    {
        $logDir = $this->projectDir . '/var/emails';
        if (!$this->filesystem->exists($logDir)) {
            $this->filesystem->mkdir($logDir);
        }

        $filename = sprintf('%s/%s_%s.txt', $logDir, date('Y-m-d_H-i-s'), str_replace(['@', '.'], '_', $email));
        $content = sprintf(
            "To: %s\nSubject: Confirm your account\n\nClick the link below to confirm your account:\nhttp://localhost:8000/api/confirm/%s",
            $email,
            $token
        );

        $this->filesystem->dumpFile($filename, $content);
    }
}
