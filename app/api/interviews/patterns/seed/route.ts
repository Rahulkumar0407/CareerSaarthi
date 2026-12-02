import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// POST /api/interviews/patterns/seed
// Upserts the canonical DSA/System Design patterns into interview_patterns
// (mirrors InterviewPattern.seedPatterns() — data already seeded via SQL)
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const patterns = [
      {
        category: "dsa",
        name: "Sliding Window",
        slug: "sliding_window",
        difficulty: "medium",
        description: "Technique for finding subarrays/substrings that satisfy certain conditions",
        examples: [
          "Maximum Sum Subarray of Size K",
          "Longest Substring Without Repeating Characters",
          "Minimum Window Substring",
        ],
        tips: ["Identify the window boundaries", "Expand/shrink based on condition", "Track window state with hash map"],
      },
      {
        category: "dsa",
        name: "Two Pointer",
        slug: "two_pointer",
        difficulty: "easy",
        description: "Using two pointers to traverse array from different positions",
        examples: ["Two Sum II", "Container With Most Water", "Three Sum"],
        tips: ["Sort array if needed", "Move pointers based on comparison", "Handle duplicates carefully"],
      },
      {
        category: "dsa",
        name: "Binary Search",
        slug: "binary_search",
        difficulty: "medium",
        description: "Divide and conquer search in sorted arrays",
        examples: ["Search in Rotated Sorted Array", "Find First and Last Position", "Median of Two Sorted Arrays"],
        tips: ["Always check for sorted condition", "Handle edge cases carefully", "Consider lower_bound vs upper_bound"],
      },
      {
        category: "dsa",
        name: "Dynamic Programming",
        slug: "dp",
        difficulty: "hard",
        description: "Breaking problems into overlapping subproblems",
        examples: ["Climbing Stairs", "Coin Change", "Longest Common Subsequence"],
        tips: ["Define state clearly", "Write recurrence relation first", "Consider memoization vs tabulation"],
      },
      {
        category: "dsa",
        name: "Graphs",
        slug: "graphs",
        difficulty: "hard",
        description: "Graph traversal and shortest path algorithms",
        examples: ["Number of Islands", "Course Schedule", "Dijkstra's Algorithm"],
        tips: ["Choose BFS for shortest path in unweighted graphs", "Use DFS for exhaustive search", "Track visited nodes"],
      },
      {
        category: "dsa",
        name: "Trees",
        slug: "trees",
        difficulty: "medium",
        description: "Binary tree and BST operations",
        examples: ["Invert Binary Tree", "Lowest Common Ancestor", "Serialize and Deserialize"],
        tips: ["Consider recursive vs iterative", "Use level-order for breadth problems", "Handle null nodes carefully"],
      },
      {
        category: "dsa",
        name: "Stack & Queue",
        slug: "stack_queue",
        difficulty: "medium",
        description: "LIFO and FIFO data structure problems",
        examples: ["Valid Parentheses", "Next Greater Element", "Implement Queue using Stacks"],
        tips: ["Stack for matching pairs", "Monotonic stack for next greater/smaller", "Queue for BFS"],
      },
      {
        category: "system-design",
        name: "Scalability",
        slug: "scalability",
        difficulty: "hard",
        description: "Designing for horizontal and vertical scaling",
        examples: ["Design Twitter", "Design URL Shortener", "Design Netflix"],
        tips: ["Consider read vs write ratio", "Use caching strategically", "Partition data effectively"],
      },
    ];

    const { error } = await supabase.from("interview_patterns").upsert(patterns, { onConflict: "slug" });

    if (error) throw error;
    return NextResponse.json({ message: "Patterns seeded successfully" });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
