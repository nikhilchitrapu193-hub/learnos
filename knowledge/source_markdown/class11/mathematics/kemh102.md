

# **Chapter 2** 

## **RELATIONS AND FUNCTIONS** 

v **_Mathematics is the indispensable instrument of all physical research. – BERTHELOT_** v 

### **<mark>2.1</mark> Introduction** 



Much of mathematics is about finding a pattern – a recognisable link between quantities that change. In our daily life, we come across many patterns that characterise relations such as brother and sister, father and son, teacher and student. In mathematics also, we come across many relations such as number _m_ is less than number _n_ , line _l_ is parallel to line _m_ , set A is a subset of set B. In all these, we notice that a relation involves pairs of objects in certain order. In this Chapter, we will learn how to link pairs of objects from two sets and then introduce relations between the two objects in the pair. Finally, we will learn about **G . W.  Leibnitz** special relations which will qualify to be functions. The **(1646–1716)** concept of function is very important in mathematics since it captures the idea of a mathematically precise correspondence between one quantity with the other. 

### **<mark>2.2</mark> Cartesian Products of Sets** 

Suppose A is a set of 2 colours and B is a set of  3 objects, i.e., 

A = {red, blue}and B = { _b_ , _c_ , _s_ }, 

where _b_ , _c_ and _s_ represent a particular bag, coat and shirt, respectively. 

How many pairs of coloured objects can be made from these two sets? Proceeding in a very orderly manner, we can see that there will be 6 distinct pairs as given below: 

(red, _b_ ), (red, _c_ ), (red, _s_ ), (blue, _b_ ), (blue, _c_ ), (blue, _s_ ). 

Thus, we get 6 distinct objects (Fig 2.1). 

Let us recall from our earlier classes that an ordered pair of elements taken from any two sets P and Q is a pair of elements written in small 

**Fig 2.1** 

Reprint 2026-27 

RELATIONS AND FUNCTIONS          25 

brackets and grouped together in a particular order, i.e., ( _p,q_ ), _p_ ∈ P and _q_ ∈ Q . This leads to the following definition: 

**<mark>Definition 1</mark>** Given two non-empty sets P and Q. The cartesian product P × Q is the set of all ordered pairs of elements from P and Q, i.e., 

P × Q = { ( _p,q_ ) : _p_ ∈ P, _q_ ∈ Q } 

If either P or Q is the null set, then P × Q will also be empty set, i.e., P × Q = φ From the illustration given above we note that 

A × B = {(red, _b_ ), (red, _c_ ), (red, _s_ ), (blue, _b_ ), (blue, _c_ ), (blue, _s_ )}. Again, consider the two sets: 

A = {DL, MP, KA}, where DL, MP, KA represent Delhi, Madhya Pradesh and Karnataka, respectively and B = {01,02, 03}representing codes for the licence plates of vehicles issued by DL, MP and KA . 

If the three states, Delhi, Madhya Pradesh and Karnataka were making codes for the licence plates of vehicles, with the restriction that the code begins with an element from set A, which are the pairs available from these sets and how many such pairs will there be (Fig 2.2)? 



<!-- Start of picture text -->
03<br>02<br>01<br>DL MP KA<br>Fig 2.2<br><!-- End of picture text -->

The available pairs are:(DL,01), (DL,02), (DL,03), (MP,01), (MP,02), (MP,03), (KA,01), (KA,02), (KA,03) and the product of set A and set B is given by 

A × B = {(DL,01), (DL,02), (DL,03), (MP,01), (MP,02), (MP,03), (KA,01), (KA,02), (KA,03)}. 

It can easily be seen that there will be 9 such pairs in the Cartesian product, since there are 3 elements in each of the sets A and B. This gives us 9 possible codes. Also note that the order in which these elements are paired is crucial. For example, the code (DL, 01) will not be the same as the code (01, DL). 

As a final illustration, consider the two sets A= { _a_ 1, _a_ 2} and 

B = { _b_ 1, _b_ 2, _b_ 3, _b_ 4} (Fig 2.3). 

A × B = {( _a_ 1, _b_ 1), ( _a_ 1, _b_ 2), ( _a_ 1, _b_ 3), ( _a_ 1, _b_ 4), ( _a_ 2, _b_ 1), ( _a_ 2, _b_ 2), ( _a_ 2, _b_ 3), ( _a_ 2, _b_ 4)}. 

The 8 ordered pairs thus formed can represent the position of points in the plane if A and B are subsets of the set of real numbers and it is obvious that the point in the position ( _a_ 1, _b_ 2) will be distinct from the point **Fig 2.3** in the position ( _b_ 2, _a_ 1). 

#### **_<mark>Remarks</mark>_** 

(i) Two ordered pairs are equal, if and only if  the corresponding first elements are equal and the second  elements are also equal. 

Reprint 2026-27 

26 MATHEMATICS 

- (ii) If there are _p_ elements in A and _q_ elements in B, then there will be _pq_ elements in A × B, i.e.,  if _n_ (A) = _p_ and _n_ (B) = _q,_ then _n_ (A × B) = _pq_ . 

- (iii) If A and B are non-empty sets and either A or B is an infinite set, then so is A × B. 

- (iv) A × A × A = {( _a_ , _b_ , _c_ ) : _a_ , _b_ , _c_ ∈ A}. Here ( _a_ , _b_ , _c_ ) is called an _ordered triplet_ . 

**Example 1** If  ( _x_ + 1, _y_ – 2) = (3,1), find the values of _x_ and _y_ . 

**Solution** Since the ordered pairs are equal, the corresponding elements are equal. Therefore _x_ + 1 = 3  and _y_ – 2 = 1. 

Solving we get _x_ = 2 and _y_ = 3. 

**Example 2** If P = { _a_ , _b_ , _c_ } and Q = { _r_ }, form the sets P × Q and Q × P. Are these two products equal? 

**Solution** By the definition of the cartesian product, P × Q =  {( _a_ , _r_ ), ( _b_ , _r_ ), ( _c_ , _r_ )} and Q × P =  {( _r_ , _a_ ), ( _r_ , _b_ ), ( _r_ , _c_ )} 

Since, by the definition of equality of ordered pairs, the pair ( _a_ , _r_ ) is not equal to the pair ( _r_ , _a_ ), we conclude that P × Q ≠ Q × P. 

However, the number of elements in each set will be the same. 



**Solution** (i) By the definition of the intersection of two sets, (B ∩ C) = {4}. Therefore, A × (B ∩ C) = {(1,4), (2,4), (3,4)}. 

(ii) Now (A × B) = {(1,3), (1,4), (2,3), (2,4), (3,3), (3,4)} and   (A × C) = {(1,4), (1,5), (1,6), (2,4), (2,5), (2,6), (3,4), (3,5), (3,6)} Therefore, (A × B) ∩ (A × C)  = {(1, 4), (2, 4), (3, 4)}. 

(iii) Since, (B ∪ C) = {3, 4, 5, 6}, we have A × (B ∪ C) = {(1,3), (1,4), (1,5), (1,6), (2,3), (2,4), (2,5), (2,6), (3,3), (3,4), (3,5), (3,6)}. 

(iv) Using the sets A × B and A × C from part (ii) above, we obtain 

(A × B) ∪ (A × C) = {(1,3), (1,4), (1,5), (1,6), (2,3), (2,4), (2,5), (2,6), (3,3), (3,4), (3,5), (3,6)}. 

Reprint 2026-27 

RELATIONS AND FUNCTIONS          27 

**Example 4** If P = {1, 2}, form the set P × P × P. 

**Solution** We have,  P × P × P =  {(1,1,1), (1,1,2), (1,2,1), (1,2,2), (2,1,1), (2,1,2), (2,2,1), (2,2,2)}. 

**Example 5** If **R** is the set of all real numbers, what do the cartesian products **R** × **R** and **R** × **R** × **R** represent? 

**Solution** The Cartesian product **R** × **R** represents the set **R** × **R** ={( _x_ , _y_ ) : _x, y_ ∈ **R** } which represents the _coordinates of all the points in two dimensional space_ and the cartesian product **R** × **R** × **R** represents the set **R** × **R** × **R** ={( _x_ , _y, z_ ) : _x, y_ , _z_ ∈ **R** } which  represents the _coordinates of all the points in three-dimensional space_ . 

**Example 6** If A × B ={( _p_ , _q_ ),( _p_ , _r_ ), ( _m_ , _q_ ), ( _m_ , _r_ )}, find A and B. 

**Solution** A = set of first elements = { _p_ , _m_ } B = set of second elements = { _q_ , _r_ }. 

### **<mark>EXERCISE 2.1</mark>** 



**2.** If the set A has 3 elements and the set B = {3, 4, 5}, then find the number of elements in (A×B). 

**3.** If G = {7, 8} and H = {5, 4, 2}, find G × H and H × G. 

**4.** State whether each of the following statements are true or false. If the statement is false, rewrite the given statement correctly. 

   - (i) If P = { _m_ , _n_ } and Q = { _n_ , _m_ }, then P × Q = {( _m_ , _n_ ),( _n_ , _m_ )}. 

   - (ii) If A and B are non-empty sets, then A × B is a non-empty set of ordered pairs ( _x_ , _y_ ) such that _x_ ∈ A and _y_ ∈ B. 

   - (iii) If A = {1, 2}, B = {3, 4}, then A × (B ∩ φ) = φ. 

**5.** If A = {–1, 1}, find A × A × A. 

**6.** If A × B = {( _a_ , _x_ ),( _a_ , _y_ ), ( _b_ , _x_ ), _(b_ , _y_ )}. Find A and B. 

**7.** Let A = {1, 2}, B = {1, 2, 3, 4}, C = {5, 6} and D = {5, 6, 7, 8}. Verify that 

   - (i) A × (B ∩ C) = (A × B) ∩ (A × C). (ii) A × C is a subset of  B × D. 

**8.** Let A = {1, 2} and B = {3, 4}.  Write A × B. How many subsets will A × B have? List them. 

**9.** Let A and B be two sets such that _n_ (A) = 3 and _n_ (B) = 2.  If ( _x_ , 1), ( _y_ , 2), ( _z_ , 1) are in A × B, find  A and B, where _x_ , _y_ and _z_ are distinct elements. 

Reprint 2026-27 

28 MATHEMATICS 

**10.** The Cartesian product A × A has 9 elements among which are found (–1, 0) and (0,1).  Find the set A and the remaining elements of A × A. 

### **<mark>2.3</mark> Relations** 

Consider the two sets P = { _a_ , _b_ , _c_ } and Q = {Ali, Bhanu, Binoy, Chandra, Divya}. The cartesian product of 

P and Q has 15 ordered pairs which can be listed as P × Q = {( _a_ , Ali), ( _a,_ Bhanu), ( _a_ , Binoy), ..., ( _c_ , Divya)}. 

We can now obtain a subset of P × Q by introducing a relation R between the first element _x_ and the second element _y_ of each ordered pair ( _x_ , _y_ ) as 



<!-- Start of picture text -->
Fig 2.4<br><!-- End of picture text -->

R= { ( _x,y_ ): _x_ is the first letter of the name _y_ , _x_ ∈ P _, y_ ∈ Q}. Then R = {( _a_ , Ali), ( _b_ , Bhanu), ( _b_ , Binoy), ( _c_ , Chandra)} A visual representation of this relation R (called an _arrow diagram_ ) is shown in Fig 2.4. 

**<mark>Definition 2</mark>** A relation R from a non-empty set A to a non-empty set B is a subset of the cartesian product  A × B. The subset is derived by describing a relationship between the first element and the second element of the ordered pairs in A × B. The second element is called the _image_ of  the first element. 

**<mark>Definition 3</mark>** The set of all first elements of the ordered pairs in a relation R from a set A to a set B is called the _domain_ of the relation R. 

**<mark>Definition 4</mark>** The set of all second elements in a relation R from a set A to a set B is called the _range_ of the relation R. The whole set B is called the _codomain_ of the relation R. Note that range ⊂ codomain. 

- **_<mark>Remarks</mark>_** (i) A _relation_ may be represented algebraically either by the _Roster method_ or by the _Set-builder method_ . 

   - (ii) An arrow diagram is a visual representation of a relation. 

**Example 7** Let A = {1, 2, 3, 4, 5, 6}. Define a relation R from A to A by 

R = {( _x_ , _y_ ) : _y_ = _x_ + 1 } 

   - (i) Depict this relation using an arrow diagram. 

   - (ii) Write down the domain, codomain and range of R. 

- **Solution** (i) By the definition of the relation, 

R **=** {(1,2), (2,3), (3,4), (4,5), (5,6)} **.** 

Reprint 2026-27 

RELATIONS AND FUNCTIONS          29 

The corresponding arrow diagram is shown in Fig 2.5. 

(ii) We can see that the domain ={1, 2, 3, 4, 5,} 

Similarly, the range = {2, 3, 4, 5, 6} and the codomain = {1, 2, 3, 4, 5, 6}. 

**Example 8** The Fig 2.6 shows a relation 





<!-- Start of picture text -->
Fig 2.5<br><!-- End of picture text -->



between the sets P and Q. Write this relation (i) in set-builder form, (ii) in roster form. What is its domain and range? 

**Solution** It is obvious that the relation R is 

“ _x_ is the square of y”. 

- (i) In set-builder form, R = {( _x_ , _y_ ): _x_ is the square of _y, x_ ∈ P, _y_ ∈ **Q** } 

- (ii) In roster form, R = {(9, 3), 

   - (9, –3), (4, 2), (4, –2), (25, 5), (25, –5)} 



<!-- Start of picture text -->
Fig 2.6<br><!-- End of picture text -->

The domain of this relation is {4, 9, 25}. 

The range of this relation is {– 2, 2, –3, 3, –5, 5}. 

Note that the element 1 is not related to any element in set P. 

The set Q is the codomain of this relation. 

<mark>A</mark><sup>**<mark>Note</mark>**The total number of relations that can be defined from a set A to a set B</sup> is the number of  possible subsets of A × B. If _n_ (A ) = _p_ and _n_ (B) = _q_ , then _n_ (A × B) = _pq_ and the total number of relations is 2<sup>_pq_</sup> . 

**Example 9** Let A = {1, 2} and B = {3, 4}. Find the number of relations from A to B. **Solution** We have, 

A × B = {(1, 3), (1, 4), (2, 3), (2, 4)}. 

Since _n_ (A×B ) = 4, the number of subsets of A×B is 2<sup>4</sup> . Therefore, the number of relations from A into B will be 2<sup>4</sup> . 

**_<mark>Remark</mark>_** A relation R from A to A is also stated as a relation on A. 

### **<mark>EXERCISE 2.2</mark>** 

**1.** Let A = {1, 2, 3,...,14}. Define a relation R from A to A by R = {( _x_ , _y_ ) : 3 _x_ – _y_ = 0, where _x_ , _y_ ∈ A}. Write down its domain, codomain and range. 

Reprint 2026-27 

30 MATHEMATICS 

**2.** Define a relation R on the set **N** of natural numbers by R = {( _x_ , _y_ ) : _y_ = _x_ + 5, _x_ is a natural number less than 4; _x_ , _y_ ∈ **N** }. Depict this relationship using roster form. Write down the domain and the range. 

**3.** A = {1, 2, 3, 5} and B = {4, 6, 9}. Define a relation R from A to B by R = {( _x_ , _y_ ): the difference between _x_ and _y_ is odd; _x_ ∈ A, _y_ ∈ B}. Write R in roster form. 

**4.** The Fig2.7 shows a relationship between the sets P and Q. Write this relation 

   - (i) in set-builder form (ii) roster form. What is its domain and range? 

**5.** Let A = {1, 2, 3, 4, 6}. Let R be the relation on A defined by 



<!-- Start of picture text -->
Fig 2.7<br><!-- End of picture text -->

   - {( _a_ , _b_ ): _a_ , _b_ ∈A, _b_ is exactly divisible by _a_ }. 

   - (i) Write R in roster form 

   - (ii) Find the domain of R 

   - (iii) Find the range of R. 

**6.** Determine the domain and range of the relation R defined by R = {( _x_ , _x_ + 5) : _x_ ∈ {0, 1, 2, 3, 4, 5}}. 

- **7** . Write the relation R = {( _x_ , _x_<sup>3</sup> ) : _x_ is a prime number less than 10} in roster form. **8** . Let A = { _x, y_ , _z_ } and B = {1, 2}. Find the number of relations from A to B. 

**9.** Let R be the relation on **Z** defined by R = {( _a_ , _b_ ): _a_ , _b_ ∈ **Z** , _a_ – _b_ is an  integer}. Find the domain and range of R. 

#### **<mark>2.4</mark> Functions** 

In this Section, we study a special type of relation called _function._ It is one of the most important concepts in mathematics. We can, visualise a function as a rule, which produces new elements out of some given elements.  There are many terms such as ‘map’ or ‘mapping’ used to denote a function. 

**<mark>Definition 5</mark>** A relation _f_ from a set A to a set B is said to be a _function_ if every element of set A has one and only one image in set B. 

In other words, a function _f_ is a relation from a non-empty set A to a non-empty set B such that the domain of _f_ is A and no two distinct ordered pairs in _f_ have the same first element. 

If _f_ is a function from A to B and ( _a_ , _b_ ) ∈ _f,_ then _f_ ( _a_ ) = _b_ , where _b_ is called the _image_ of _a_ under _f_ and _a_ is called the _preimage_ of _b_ under _f_ . 

Reprint 2026-27 

RELATIONS AND FUNCTIONS          31 

The function _f_ from A to B is denoted by _f_ : A à B. Looking at the previous examples, we can easily see that the relation in Example 7 is not a function because the element 6 has no image. 

Again, the relation in Example 8 is not a function because the elements in the domain are connected to more than one images. Similarly, the relation in  Example 9 is also not a function. ( _Why_ ?) In the examples given below, we will see many more relations some of which are functions and others are not. 

**Example 10** Let **N** be the set of natural numbers and the relation R be defined on N such that  R = {( _x_ , _y_ ) : _y_ = 2 _x, x, y_ ∈ **N** }. 

What is the domain, codomain and range of R? Is this relation a function? 

**Solution** The domain of R is the set of natural numbers **N** . The codomain is also **N** . The range is the set of even natural numbers. 

Since every natural number _n_ has one and only one image, this relation is a function. 

**Example 11** Examine each of the following relations given below and state in each case, giving reasons whether it is a function or not? 

   - (i) R = {(2,1),(3,1), (4,2)}, (ii) R = {(2,2),(2,4),(3,3), (4,4)} 

   - (iii) R = {(1,2),(2,3),(3,4), (4,5), (5,6), (6,7)} 

- **Solution** (i) Since 2, 3, 4 are the elements of domain of R having their unique images, this relation R is a function. 

   - (ii) Since the same first element 2 corresponds to two different images 2 and 4, this relation is not a function. 

   - (iii) Since every element has one and only one image, this relation is a function. 

**<mark>Definition 6</mark>** A function which has either R or one of its subsets as its range is called a _real valued function_ . Further, if its domain is also either R or a subset of R, it is called a _real function_ . 

**Example 12** Let **N** be the set of natural numbers.  Define a real valued function 

_f_ : **N** à **N** by _f_ ( _x_ ) = 2 _x_ + 1. Using this definition, complete the table given below. 

|_x_|1|2|3|4|5|6|7|
|---|---|---|---|---|---|---|---|
|_y_|_f_(1) = ...|_f_(2) = ...|_f_(3) = ...|_f_(4) = ...|_f_(5) = ...|_f_(6) = ...|_f_(7) = ...|
|**Solu**|**tion **The co|mpleted tab|le is given|by||||
|_x_|1|2|3|4|5|6|7|
|_y_|_f_(1) = 3|_f_(2) = 5|_f_(3) = 7|_f_(4) = 9|_f_(5) = 11|_f_(6) = 13|_f_(7) =15|



Reprint 2026-27 

32 MATHEMATICS 

#### **2.4.1** **_Some functions and their graphs_** 

(i) **Identity function** Let **R** be the set of real numbers. Define the real valued function _f_ : **R** → **R** by _y_ = _f_ ( _x_ ) = _x_ for each _x_ ∈ **R** . Such a function is called the _identity function_ . Here the domain and range of _f_ are **R** . The graph is a straight line as shown in Fig 2.8. It passes through the origin. 

**Fig 2.8** 

- (ii) **Constant function** Define the function _f_ : **R** → **R** by _y = f_ ( _x_ ) = _c_ , _x_ ∈ **R** where _c_ is a constant and each _x_ ∈ **R** . Here domain of _f_ is **R** and its range is { _c_ }. 

**Fig 2.9** 

Reprint 2026-27 

RELATIONS AND FUNCTIONS          33 

The graph is a line parallel to _x_ -axis. For example, if _f_ ( _x_ )=3 for each _x_ ∈ **R** , then its graph will be a line as shown in the Fig 2.9. 

(iii) **Polynomial function** A function _f_ : **R** → **R** is said to be _polynomial function_ if for each _x_ in **R** , _y_ = _f_ ( _x_ ) = _a_ 0 + _a_ 1 _x_ + _a_ 2 _x_<sup>2</sup> + ...+ _an x_<sup>_n_</sup> _,_ where _n_ is a non-negative integer and _a_ 0, _a_ 1, _a_ 2,..., _an_ ∈ **R** . 

The functions defined by _f_ ( _x_ ) = _x_<sup>3</sup> – _x_<sup>2</sup> + 2, and _g_ ( _x_ ) = _x_<sup>4</sup> + 2<sup>_x_are some examples</sup> 

2 of polynomial functions, whereas the function _h_ defined by _h_ ( _x_ ) = _x_ 3 + 2 _x_ is not a polynomial function.( _Why_ ?) 

**Example 13** Define the function _f_ : **R** → **R** by _y = f_ ( _x_ ) = _x_<sup>2</sup> _, x_ ∈ **R** . Complete the Table given below by using this definition. What is the domain and range of this function? Draw the graph of _f_ . 

|_x_|– 4|–3|–2|–1|0|1|2|3|4|
|---|---|---|---|---|---|---|---|---|---|
|_y_=_f_(_x_) =_x_<sup>2</sup>||||||||||
|**Solution**The co<br>_x_|mpleted<br>– 4|Table<br>–3|is giv<br>–2|en bel<br>–1|ow:<br>0|1|2|3|4|
|_y_=_f_(_x_) =_x_<sup>2</sup>|16|9|4|1|0|1|4|9|16|
|Domain of_f_= {<br>by Fig 2.10|_x_:_x_∈|**R**}. R|ange|of_f_|= {_x_<br>_2_|:_x_∈|**R**}. T|he gra|ph of_f_is given|





<!-- Start of picture text -->
Fig 2.10<br><!-- End of picture text -->

Reprint 2026-27 

34 MATHEMATICS 

**Example 14** Draw the graph of the function **_f_** : **R** → **R** defined by _f_ ( _x_ ) = _x_<sup>3</sup> , _x_ ∈ **R** . 

#### **Solution** We have 

_f_ (0) = 0, _f_ (1) = 1, _f_ (–1) = –1, _f_ (2) = 8, _f_ (–2) = –8, _f_ (3) = 27; _f_ (–3) = –27, etc. Therefore, _f_ = {( _x_ , _x_<sup>3</sup> ): _x_ ∈ **R** }. The graph of _f_ is given in Fig 2.11. 

**Fig 2.11** _<u>f</u>_ <u>(</u> _x_ <u>)</u> (iv) **Rational functions** are functions of the type _g_ ( _x_ )<sup>, where</sup><sup>_f_(</sup><sup>_x_) and</sup><sup>_g_(</sup><sup>_x_) are</sup> 

polynomial functions of _x_ defined in a domain, where _g_ ( _x_ ) ≠ 0. 

1 **Example 15** Define the real valued function _f_ : **R** – {0} → **R** defined by _f_ ( _x_ ) = _x_<sup>_,_</sup> 

_x_ ∈ **R** –{0}.  Complete the Table given below using this definition. What is the domain and range of this function? 

|_x_<br>–2|–1.5<br>–1|–0.5|0.25|0.5<br>1|1.5<br>2|
|---|---|---|---|---|---|
|_y_=<br>1<br>_x_<br>...|...<br>...|...|...|...<br>...|...<br>...|
|**Solution**The completed<br>|Table is given<br><br>|by<br>||||
|_x_<br>–2|–1.5<br>–1|–0.5|0.25|0.5|1<br>1.5<br>2|
|_y_=<br>1<br>_x_<br>– 0.5|– 0.67 –1|– 2|4|2|1<br>0.67<br>0.5|



Reprint 2026-27 

RELATIONS AND FUNCTIONS          35 

The domain is all real numbers except 0 and its range is also all real numbers except 0. The graph of _f_ is given in Fig 2.12. 



<!-- Start of picture text -->
Fig 2.12<br><!-- End of picture text -->

(v) **The Modulus function** The function _f_ : **R** → **R** defined by _f_ ( _x_ ) = | _x_ | for each _x_ ∈ **R** is called _modulus function_ . For each non-negative value of _x_ , _f_ ( _x_ ) is equal to _x_ . But for negative values of _x_ , the value of _f_ ( _x_ ) is the negative of the value of _x,_ i.e., 



The graph of the modulus function is given in Fig 2.13. 

(vi) **Signum function** The function _f_ : **R** → **R** defined by 





<!-- Start of picture text -->
Fig 2.13<br><!-- End of picture text -->

Reprint 2026-27 

36 MATHEMATICS 

is called the _signum function_ . The domain of the signum function is **R** and the range is the set {–1, 0, 1}. The graph of the signum function is given by the Fig 2.14. 



<!-- Start of picture text -->
Fig 2.14<br><!-- End of picture text -->

(vii) **Greatest integer function** The function _f_ : **R** → **R** defined by _f_ ( _x_ ) = [ _x_ ], _x_ ∈ **R** assumes the value of the greatest integer, less than or equal to _x_ . Such a function is called the _greatest integer function._ 

From the definition of [ _x_ ], we can see that [ _x_ ] = –1 for –1 ≤ _x_ < 0 [ _x_ ] =   0 for 0 ≤ _x_ < 1 [ _x_ ] =   1 for 1 ≤ _x_ < 2 [ _x_ ] =   2 for 2 ≤ _x_ < 3 and so on. **Fig 2.15** The graph of the function is shown in Fig 2.15. 

**2.4.2** **_Algebra of real functions_** In this Section, we shall learn how to add two real functions, subtract a real function from another, multiply a real function by a scalar (here by a scalar we mean a real number), multiply two real functions and divide one real function by another. 

(i) **Addition of two real functions** Let _f_ : X → **R** and _g_ : X → **R** be any two real functions, where X ⊂ **R** . Then, we define ( _f_ + _g_ ): X → **R** by 

( _f_ + _g_ ) ( _x_ ) = _f_ ( _x_ ) + _g_ ( _x_ ), for all _x_ ∈ X. 

Reprint 2026-27 

RELATIONS AND FUNCTIONS          37 

(ii) **Subtraction of a real function from another** Let _f_ : X → **R** and _g_ : X → **R** be any two real functions, where X ⊂ **R** . Then, we define ( _f_ – _g_ ) : X→ **R** by ( _f_ – _g_ ) ( _x_ ) = _f_ ( _x_ ) – _g_ ( _x_ ), for all _x_ ∈ X. 

(iii) **Multiplication by a scalar** Let _f_ : X→ **R** be a real valued function and α be a scalar. Here by scalar, we mean a real number. Then the product α _f_ is a function from X to **R** defined by (α _f_ ) ( _x_ ) =  α _f_ ( _x_ ), _x_ ∈X. 

(iv) **Multiplication of two real functions** The product (or multiplication) of two real functions _f_ :X→ **R** and _g_ :X→ **R** is a function _fg_ :X→ **R** defined by ( _fg_ ) ( _x_ ) = _f_ ( _x_ ) _g_ ( _x_ ), for all _x_ ∈ X. This is also called _pointwise multiplication._ 

(v) **Quotient of two real functions** Let _f_ and _g_ be two real functions defined from 





2 **Example 16** Let _f_ ( _x_ ) = _x_ and _g_ ( _x_ ) = 2 _x_ + 1 be two real functions.Find 



**Solution** We have, 



**Example 17** Let _f_ ( _x_ ) = _x_<sup>and</sup><sup>_g_(</sup><sup>_x_) =</sup><sup>_x_be two functions defined over the set of non-</sup> 







Reprint 2026-27 

MATHEMATICS 

38 

### **<mark>EXERCISE 2.3</mark>** 

**1.** Which of the following relations are functions? Give reasons. If it is a function, determine its domain and range. 

(i) {(2,1), (5,1), (8,1), (11,1), (14,1), (17,1)} (ii) {(2,1), (4,2), (6,3), (8,4), (10,5), (12,6), (14,7)} (iii) {(1,3), (1,5), (2,5)}. 

**2.** Find the domain and range of the following real functions: 



**3.** A function _f_ is defined by _f_ ( _x_ ) = 2 _x_ –5. Write down the values of 

   - (i) _f_ (0), (ii) _f_ (7),    (iii) _f_ (–3). 

**4.** The function ‘ _t_ ’ which maps temperature in degree Celsius into temperature in 9C 

degree Fahrenheit is defined by _t_ (C) = 5<sup>+ 32.</sup> 

Find (i) _t_ (0)      (ii) _t_ (28)     (iii) _t_ (–10)    (iv)  The value of C, when _t_ (C) = 212. 

**5.** Find the range of each of the following functions. 

(i) _f_ ( _x_ )  = 2 – 3 _x, x_ ∈ **R** _, x_ > 0. 

(ii) _f_ ( _x_ )  = _x_<sup>2</sup> + 2 _, x_ is a real number. (iii) _f_ ( _x_ )  = _x_ , _x_ is a real number. 

### **_Miscellaneous Examples_** 

**Example 18** Let **R** be the set of real numbers. Define the real function 

_f_ : **R** → **R** by _f_ ( _x_ ) = _x_ + 10 

and sketch the graph of this function. 

**Solution** Here _f_ (0) = 10, _f_ (1) = 11, _f_ (2) = 12, ..., _f_ (10) = 20, etc., and 

_f_ (–1) = 9, _f_ (–2) = 8, ..., _f_ (–10) = 0 and so on. 

Therefore, shape of the graph of the given function assumes the form as shown in Fig 2.16. 

**_<mark>Remark</mark>_** The function _f_ defined by _f_ ( _x_ ) = _mx_ **+** _c , x_ ∈ **R** , is called _linear function_ , where _m_ and _c_ are constants. Above function is an example of a _linear function_ . 



<!-- Start of picture text -->
Fig 2.16<br><!-- End of picture text -->

Reprint 2026-27 

RELATIONS AND FUNCTIONS          39 

**Example 19** Let R be a relation from **Q** to **Q** defined by R = {( _a_ , _b_ ): _a_ , _b_ ∈ **Q** and _a_ – _b_ ∈ **Z** }. Show that 





**Example 20** Let _f_ = {(1,1), (2,3), (0, –1), (–1, –3)} be a linear function from **Z** into **Z** . Find _f_ ( _x_ ). 

**Solution** Since _f_ is a linear function, _f_ ( _x) = mx + c._ Also, since (1, 1), (0 _,_ – 1) ∈ R, _f_ (1) = _m_ + _c_ = 1 and _f_ (0) = _c_ = –1. This gives _m_ = 2 and _f_ ( _x_ ) = 2 _x_ – 1. 



2 **Solution** Since _x_ –5 _x_ + 4 = ( _x_ – 4) ( _x_ –1), the function _f_ is defined for all real numbers except at _x_ = 4 and _x_ = 1. Hence the domain of _f_ is **R** – {1, 4}. **Example 22** The function _f_ is defined by 



Draw the graph of _f_ ( _x_ ). 

**Solution** Here, _f_ ( _x_ ) = 1 – _x_ , _x_ < 0, this gives _f_ (– 4) = 1 – (– 4)= 5; 





Reprint 2026-27 

40 MATHEMATICS 

### **_Miscellaneous Exercise on Chapter 2_** 



⎧⎪ _x_ 2 , 0 ≤ _x_ ≤ 2 The relation _g_ is defined by _g_ ( _x_ ) =⎨ ⎪⎩3 _x_ , 2 ≤ _x_ ≤ 10 Show that _f_ is a function and _g_ is not a function. 



**3.** Find the domain of the function _f_ ( _x_ ) 



**4.** Find the domain and the range of the real function _f_ defined by _f_ ( _x_ )  = ( _x_ −1) . 

**5.** Find the domain and the range of the real function _f_ defined by _f_ ( _x_ ) = _x_ –1 . 



**7.** Let _f_ , _g_ : **R** → **R** be defined, respectively by _f_ ( _x_ ) = _x_ + 1, _g_ ( _x_ ) = 2 _x_ – 3. Find 



**8.** Let _f_ = {(1,1), (2,3), (0,–1), (–1, –3)} be a function from **Z** to **Z** defined by _f_ ( _x_ ) = _ax_ + _b,_ for some integers _a_ , _b_ . Determine _a_ , _b_ . 

- 2 

- **9.** Let R be a relation from **N** to **N** defined by R = {( _a_ , _b_ ) : _a_ , _b_ ∈ **N** and _a_ = _b_ }. Are the following true? 



**10.** Let A ={1,2,3,4}, B = {1,5,9,11,15,16} and _f_ = {(1,5), (2,9), (3,1), (4,5), (2,11)} Are the following true? (i) _f_ is a relation from A to B (ii) _f_ is a function from A to B. 

Justify your answer in each case. 

Reprint 2026-27 

RELATIONS AND FUNCTIONS          41 

**11.** Let _f_ be the subset of **Z** _×_ **Z** _defined by f =_ {( _ab_ , _a_ + _b_ ) : _a_ , _b_ ∈ **Z** }. Is _f_ a function from **Z** to **Z** ? Justify your answer. 

**12.** Let A = {9,10,11,12,13} and let _f_ : A→ **N** be defined by _f_ ( _n_ ) = the highest prime factor of _n_ . Find the range of _f_ . 

### **_Summary_** 

In this Chapter, we studied about relations and functions.The main features of this Chapter are as follows: 

- ® **_Ordered pair_** A pair of elements grouped together in a particular order. 

- ® **_Cartesian product_** A × B of two sets A and B is given by 

   - A × B =  {( _a_ , _b_ ): _a_ ∈ A, _b_ ∈ B} 

   - In particular **R** × **R** = {( _x_ , _y_ ): _x_ , _y_ ∈ **R** } 

   - and **R** × **R** × **R** = {( _x_ , _y_ , _z_ ): _x_ , _y_ , _z_ ∈ **R** } 

- ® If ( _a_ , _b_ ) = ( _x_ , _y_ ), then _a_ = _x_ and _b_ = _y._ 

- ® If _n_ (A) = _p_ and _n_ (B) = _q_ , then _n_ (A × B) = _pq_ . 

- ® A × φ = φ 

- ® In general, A × B ≠ B × A. 

- ® **_Relation_** A relation R from a set A to a set B is a subset of the cartesian product A × B obtained by describing a relationship between the first element _x_ and the second element _y_ of the ordered pairs in A × B. 

- ® The **_image_** of an element _x_ under a relation R is given by _y_ , where ( _x_ , _y_ ) ∈ R, 

- ® The **_domain_** of R is the set of all first elements of the ordered pairs in a relation R. 

- ® The **_range_** of the relation R is the set of all second elements of the ordered pairs in a relation R. 

- ® **_Function_** A function _f_ from a set A to a set B is a specific type of relation for which every element _x_ of set A has one and only one image _y_ in set B. 

We write _f_ : A→B, where _f_ ( _x_ ) = _y_ . 

- ® A is the domain and B is the codomain of _f_ . 

Reprint 2026-27 

42 MATHEMATICS 

- ® The range of the function is the set of images. 

- ® A real function has the set of real numbers or one of its subsets both as its domain and as its range. 

- ® **_Algebra of functions_** For functions _f_ : X  → **R** and _g_ : X → **R** , we have 

   - ( _f_ + _g_ ) ( _x_ ) = _f_ ( _x_ ) + _g_ ( _x_ ), _x_ ∈ X 

   - ( _f_ – _g_ ) ( _x_ ) = _f_ ( _x_ ) – _g_ ( _x_ ), _x_ ∈ X 

   - ( _f_ . _g_ ) ( _x_ )    = _f_ ( _x_ ) . _g_ ( _x_ ), _x_ ∈ X 

( _kf_ ) ( _x_ )     = _k_ ( _f_ ( _x_ ) ), _x_ ∈ X, where _k_ is a real number. ⎛⎞ _<u>f f</u>_ <u>(</u> _x_ <u>)</u> ⎜⎟ ( _x_ ) =<sup>∈X,</sup><sup>_g_(</sup><sup>_x_) ≠ 0</sup> ⎝⎠ _g g_ ( _x_ )<sup>,</sup><sup>_x_</sup> 

### **_Historical Note_** 

The word FUNCTION first appears in a Latin manuscript “Methodus tangentium inversa, seu de fuctionibus” written by Gottfried Wilhelm Leibnitz (1646-1716) in 1673; Leibnitz used the word in the non-analytical sense. He considered a function in terms of “mathematical job” – the “employee” being just a curve. 

On July 5, 1698, Johan Bernoulli, in a letter to Leibnitz, for the first time deliberately  assigned a specialised use of the term _function_ in the analytical sense. At the end of that month, Leibnitz replied showing his approval. 

_Function is found in English in 1779 in_ Chambers’ Cyclopaedia: “The term function is used in algebra, for an analytical expression any way compounded of a variable quantity, and of numbers, or constant quantities”. 



<!-- Start of picture text -->
— —<br>v<br><!-- End of picture text -->

Reprint 2026-27 

