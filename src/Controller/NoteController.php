<?php

namespace App\Controller;

use App\Entity\Note;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

/**
 * @Route("/api/notes")
 */
class NoteController extends AbstractController
{
    /**
     * @Route("", name="api_notes_list", methods={"GET"})
     */
    public function list(Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $user = $this->getUser();
        $search = $request->query->get('search');
        $status = $request->query->get('status');
        $category = $request->query->get('category');

        $notes = $entityManager->getRepository(Note::class)->findByFilters($user, $search, $status, $category);

        $data = [];
        foreach ($notes as $note) {
            $data[] = [
                'id' => $note->getId(),
                'title' => $note->getTitle(),
                'content' => $note->getContent(),
                'category' => $note->getCategory(),
                'status' => $note->getStatus(),
            ];
        }

        return new JsonResponse($data);
    }

    /**
     * @Route("", name="api_notes_create", methods={"POST"})
     */
    public function create(Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        if (!$data || !isset($data['title'], $data['content'])) {
            return new JsonResponse(['error' => 'Title and content are required'], Response::HTTP_BAD_REQUEST);
        }

        $note = new Note();
        $note->setTitle($data['title']);
        $note->setContent($data['content']);
        $note->setCategory($data['category'] ?? 'general');
        $note->setStatus($data['status'] ?? 'new');
        $note->setUser($this->getUser());

        $entityManager->persist($note);
        $entityManager->flush();

        return new JsonResponse(['message' => 'Note created', 'id' => $note->getId()], Response::HTTP_CREATED);
    }

    /**
     * @Route("/{id}", name="api_notes_update", methods={"PUT", "PATCH"})
     */
    public function update(int $id, Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $note = $entityManager->getRepository(Note::class)->findOneBy(['id' => $id, 'user' => $this->getUser()]);

        if (!$note) {
            return new JsonResponse(['error' => 'Note not found'], Response::HTTP_NOT_FOUND);
        }

        $data = json_decode($request->getContent(), true);
        if (isset($data['title']))
            $note->setTitle($data['title']);
        if (isset($data['content']))
            $note->setContent($data['content']);
        if (isset($data['category']))
            $note->setCategory($data['category']);
        if (isset($data['status']))
            $note->setStatus($data['status']);

        $entityManager->flush();

        return new JsonResponse(['message' => 'Note updated']);
    }

    /**
     * @Route("/{id}", name="api_notes_delete", methods={"DELETE"})
     */
    public function delete(int $id, EntityManagerInterface $entityManager): JsonResponse
    {
        $note = $entityManager->getRepository(Note::class)->findOneBy(['id' => $id, 'user' => $this->getUser()]);

        if (!$note) {
            return new JsonResponse(['error' => 'Note not found'], Response::HTTP_NOT_FOUND);
        }

        $entityManager->remove($note);
        $entityManager->flush();

        return new JsonResponse(['message' => 'Note deleted']);
    }
}
