import { Todo } from "../models/todo.model.js";

/**
 * TODO: Create a new todo
 * - Extract data from req.body
 * - Create todo in database
 * - Return 201 with created todo
 */
export async function createTodo(req, res, next) {
  try {
    const data = req.body;

    const todo = await Todo.create(data);

    return res.status(201).json(todo);
  } catch (error) {
    next(error);
  }
}

/**
 * TODO: List todos with pagination and filters
 * - Support query params: page, limit, completed, priority, search
 * - Default: page=1, limit=10
 * - Return: { data: [...], meta: { total, page, limit, pages } }
 */
export async function listTodos(req, res, next) {
  try {
    const { page = 1, limit = 10, completed, priority, search } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.max(1, Number(limit) || 10);

    const skip = (currentPage - 1) * pageLimit;

    const filters = {};

    if (completed !== undefined) {
      filters.completed = completed === "true";
    }

    if (priority) {
      filters.priority = priority;
    }

    if (search) {
      filters.title = {
        $regex: search,
        $options: "i",
      };
    }

    const [todos, total] = await Promise.all([
      Todo.find(filters).sort({ createdAt: -1 }).skip(skip).limit(pageLimit),
      Todo.countDocuments(filters),
    ]);

    const pages = Math.ceil(total / pageLimit);

    return res.status(200).json({
      data: todos,
      meta: {
        total,
        page: currentPage,
        limit: pageLimit,
        pages,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * TODO: Get single todo by ID
 * - Return 404 if not found
 */
export async function getTodo(req, res, next) {
  try {
    const id = req.params.id;

    const todo = await Todo.findById(id);

    if (!todo) {
      return res.status(404).json({
        error: {
          message: "todo not found",
        },
      });
    }

    return res.status(200).json(todo);
  } catch (error) {
    next(error);
  }
}

/**
 * TODO: Update todo by ID
 * - Use findByIdAndUpdate with { new: true, runValidators: true }
 * - Return 404 if not found
 */
export async function updateTodo(req, res, next) {
  try {
    const id = req.params.id;
    const data = req.body;

    const todo = await Todo.findByIdAndUpdate(
      id,
      {
        $set: data,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!todo)
      return res.status(404).json({
        error: {
          message: "Todo not found",
        },
      });

    return res.status(200).json(todo);
  } catch (error) {
    next(error);
  }
}

/**
 * TODO: Toggle completed status
 * - Find todo, flip completed, save
 * - Return 404 if not found
 */
export async function toggleTodo(req, res, next) {
  try {
    const id = req.params.id;

    const todo = await Todo.findById(id);

    if (!todo)
      return res.status(404).json({
        error: {
          message: "todo not found",
        },
      });

    todo.completed = !todo.completed;

    await todo.save();

    return res.status(200).json(todo);
  } catch (error) {
    next(error);
  }
}

/**
 * TODO: Delete todo by ID
 * - Return 204 (no content) on success
 * - Return 404 if not found
 */
export async function deleteTodo(req, res, next) {
  try {
    const id = req.params.id;

    const todo = await Todo.findByIdAndDelete(id);

    if (!todo)
      return res.status(404).json({
        error: {
          message: "todo not found",
        },
      });

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}
