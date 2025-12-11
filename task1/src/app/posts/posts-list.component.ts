import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PostService, Post, Comment } from './post.service';

@Component({
  selector: 'app-posts-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './posts-list.component.html',
  styleUrls: ['./posts-list.component.css'],
})
export class PostsListComponent implements OnInit {
  posts: Post[] = [];
  commentsByPostId = new Map<number, Comment[]>();
  loadingPosts = false;
  loadingCommentsFor: number | null = null;
  currentPage = 1;
  readonly pageSize = 20;

  constructor(private postService: PostService) {}

  ngOnInit(): void {
    this.loadPosts();
  }

  loadPosts(): void {
    this.loadingPosts = true;
    this.postService.getPosts(this.currentPage, this.pageSize).subscribe({
      next: (posts) => {
        this.posts = posts;
        this.loadingPosts = false;
      },
      error: (err) => {
        console.error('Failed to load posts', err);
        this.loadingPosts = false;
      },
    });
  }

  loadComments(postId: number): void {
    // avoid refetch if we already have them
    if (this.commentsByPostId.has(postId)) {
      return;
    }

    this.loadingCommentsFor = postId;
    this.postService.getCommentsForPost(postId).subscribe({
      next: (comments) => {
        this.commentsByPostId.set(postId, comments);
        this.loadingCommentsFor = null;
      },
      error: (err) => {
        console.error('Failed to load comments', err);
        this.loadingCommentsFor = null;
      },
    });
  }

  goToPreviousPage(): void {
    if (this.currentPage === 1) return;
    this.currentPage--;
    this.commentsByPostId.clear();
    this.loadPosts();
  }

  goToNextPage(): void {
    this.currentPage++;
    this.commentsByPostId.clear();
    this.loadPosts();
  }
}
