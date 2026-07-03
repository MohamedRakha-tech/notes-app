class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
    this.paginationMeta = { page: 1, limit: 10 };
  }

  search() {
    const { search } = this.queryString;
    if (search && search.length <= 100) {
      this.query = this.query.find({
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } },
        ],
      });
    }
    return this;
  }

  filter() {
    const filter = {};
    if (this.queryString.category) {
      filter.category = this.queryString.category;
    }
    if (this.queryString.status) {
      filter.status = this.queryString.status;
    }
    if (this.queryString.tags) {
      const tags = this.queryString.tags.split(',').map((t) => t.trim().toLowerCase());
      filter.tags = { $in: tags };
    }
    if (Object.keys(filter).length > 0) {
      this.query = this.query.find(filter);
    }
    return this;
  }

  sort() {
    const ALLOWED_SORT = ['createdAt', '-createdAt', 'title', '-title', 'updatedAt', '-updatedAt'];
    if (this.queryString.sort) {
      const fields = this.queryString.sort.split(',');
      const sanitized = fields.filter((f) => ALLOWED_SORT.includes(f));
      if (sanitized.length > 0) {
        this.query = this.query.sort(sanitized.join(' '));
      }
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  paginate() {
    const page = Math.max(parseInt(this.queryString.page, 10) || 1, 1);
    const limit = Math.min(parseInt(this.queryString.limit, 10) || 10, 100);
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    this.paginationMeta = { page, limit };
    return this;
  }

  getPaginationMeta(total) {
    const { page, limit } = this.paginationMeta;
    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }
}

module.exports = APIFeatures;
